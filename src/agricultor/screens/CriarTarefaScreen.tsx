import { useNavegacao } from '../../navegacao/NavegacaoContext';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '../../components/AppText';
import { Button } from '../../components/Button';
import { Notice } from '../../components/Notice';
import { TextField } from '../../components/TextField';
import { colors } from '../../theme';
import { AgricultorScreen } from '../components/AgricultorScreen';
import { CampoSelecao } from '../components/CampoSelecao';
import { Filtros } from '../components/Filtros';
import { Icon } from '../components/Icon';
import { PessoaCard } from '../components/PessoaCard';
import { SeletorModal } from '../components/SeletorModal';
import { catalogo as catalogoDemonstracao, empresa, tarefaDemonstracao, tarefaFormularioVazio } from '../constants/demonstracao';
import { acoes, ambitos, prioridades } from '../constants/opcoes';
import type { CriarTarefaDTO } from '../dtos/CriarTarefaDTO';
import { useAgricultor } from '../hooks/useAgricultor';
import type { CriarTarefaFormulario } from '../types/CriarTarefaFormulario';
import type { ErrosFormulario } from '../types/ErrosFormulario';
import { dataParaISO, validarCriarTarefa } from '../validators/validarCriarTarefa';

type Seletor = 'campoId' | 'parcelaId' | 'plantacaoId' | 'prioridade';

export function CriarTarefaScreen({ selecionarParcela = false }: { selecionarParcela?: boolean }) {
  const navegacao = useNavegacao();
  const [form, setForm] = useState<CriarTarefaFormulario>(() => ({ ...(selecionarParcela ? tarefaDemonstracao : tarefaFormularioVazio) }));
  const [erros, setErros] = useState<ErrosFormulario<CriarTarefaFormulario>>({});
  const [seletor, setSeletor] = useState<Seletor | null>(selecionarParcela ? 'parcelaId' : null);
  const { registrarDTO, operadores: operadoresDaEmpresa } = useAgricultor();
  const catalogo = { ...catalogoDemonstracao, operadores: operadoresDaEmpresa };
  const campos = catalogo.campos.filter(c => c.empresaId === empresa.id);
  const parcelas = catalogo.parcelas.filter(p => p.campoId === form.campoId);
  const plantacoes = catalogo.plantacoes.filter(p => p.parcelaId === form.parcelaId);
  const operadores = catalogo.operadores.filter(o => o.empresaId === empresa.id);
  const campo = campos.find(c => c.id === form.campoId);
  const parcela = parcelas.find(p => p.id === form.parcelaId);
  const operador = operadores.find(o => o.id === form.operadorId);

  function alterar<K extends keyof CriarTarefaFormulario>(chave: K, valor: CriarTarefaFormulario[K]) {
    setForm(atual => {
      const proximo = { ...atual, [chave]: valor };
      if (chave === 'campoId' && valor !== atual.campoId) { proximo.parcelaId = ''; proximo.plantacaoId = ''; }
      if (chave === 'parcelaId' && valor !== atual.parcelaId) proximo.plantacaoId = '';
      if (chave === 'ambito' && valor !== atual.ambito) {
        proximo.plantacaoId = '';
        if (valor === 'campo') proximo.parcelaId = '';
      }
      return proximo;
    });
  }
  function submeter() {
    const novosErros = validarCriarTarefa(form, empresa.id, catalogo);
    setErros(novosErros);
    if (Object.keys(novosErros).length) return;
    const data = dataParaISO(form.data);
    if (!data) return;
    const comum = {
      empresaId: empresa.id, titulo: form.titulo.trim(), tipoAcao: form.tipoAcao,
      campoId: form.campoId, operadorId: form.operadorId, data, hora: form.hora.trim(),
      prioridade: form.prioridade, instrucoes: form.instrucoes.trim(),
    };
    const dto: CriarTarefaDTO = form.ambito === 'campo'
      ? { ...comum, ambito: 'campo' }
      : form.ambito === 'parcela'
        ? { ...comum, ambito: 'parcela', parcelaId: form.parcelaId }
        : { ...comum, ambito: 'plantacao', parcelaId: form.parcelaId, plantacaoId: form.plantacaoId };
    registrarDTO('criacaoTarefa', dto);
    navegacao.substituir({ nome: 'tarefaAtribuida' });
  }
  const opcoesSeletor = seletor === 'campoId' ? campos.map(c => ({ value: c.id, label: c.nome }))
    : seletor === 'parcelaId' ? parcelas.map(p => ({ value: p.id, label: p.nome, descricao: p.descricao }))
      : seletor === 'plantacaoId' ? plantacoes.map(p => ({ value: p.id, label: p.nome })) : prioridades;
  const titulosSeletor = { campoId: 'Selecionar campo', parcelaId: 'Selecionar parcela', plantacaoId: 'Selecionar plantação', prioridade: 'Selecionar prioridade' };

  return <>
    <AgricultorScreen title="Criar tarefa" subtitle={`${empresa.nome} · Atribuir a um operador`} modal>
      <TextField label="Título da tarefa" value={form.titulo} onChangeText={v => alterar('titulo', v)} error={erros.titulo} placeholder="Rega da manhã · P01" />
      <AppText variant="action">Tipo de ação</AppText>
      <Filtros label="Tipo de ação" opcoes={acoes} valor={form.tipoAcao} onChange={v => alterar('tipoAcao', v)} />
      {!!erros.tipoAcao && <AppText color={colors.dangerText}>{erros.tipoAcao}</AppText>}
      <AppText variant="subtitle">Âmbito da tarefa</AppText>
      <Filtros label="Âmbito da tarefa" opcoes={ambitos} valor={form.ambito} onChange={v => alterar('ambito', v)} />
      {!!erros.ambito && <AppText color={colors.dangerText}>{erros.ambito}</AppText>}
      <CampoSelecao label="Campo" valor={campo?.nome} onPress={() => setSeletor('campoId')} error={erros.campoId} />
      {form.ambito !== 'campo' && <CampoSelecao label="Parcela associada" valor={parcela?.nome} disabled={!campo} onPress={() => setSeletor('parcelaId')} error={erros.parcelaId} />}
      {form.ambito === 'plantacao' && <CampoSelecao label="Plantação associada" valor={plantacoes.find(p => p.id === form.plantacaoId)?.nome} disabled={!parcela} placeholder={parcela && plantacoes.length === 0 ? 'Sem plantação nesta parcela' : 'Selecionar'} onPress={() => setSeletor('plantacaoId')} error={erros.plantacaoId} />}
      <View style={styles.operators}><AppText variant="action">Atribuir a operador</AppText>
        {operadores.map(o => <PessoaCard key={o.id} nome={o.nome} iniciais={o.iniciais} detalhe={o.pendentes ? `${o.pendentes} ${o.pendentes === 1 ? 'pendente' : 'pendentes'}${o.emCurso ? ` · ${o.emCurso} em curso` : ''}` : 'Sem tarefas pendentes'} selected={form.operadorId === o.id} selecao onPress={() => alterar('operadorId', o.id)} />)}
        {!!erros.operadorId && <AppText variant="caption" color={colors.dangerText} accessibilityLiveRegion="polite">{erros.operadorId}</AppText>}
      </View>
      <View style={styles.row}><View style={styles.column}><TextField label="Prazo" value={form.data} placeholder="DD/MM/AAAA" keyboardType="numbers-and-punctuation" maxLength={10} onChangeText={v => alterar('data', v)} error={erros.data} /></View>
        <View style={styles.column}><TextField label="Hora" value={form.hora} placeholder="HH:mm" keyboardType="numbers-and-punctuation" maxLength={5} onChangeText={v => alterar('hora', v)} error={erros.hora} /></View></View>
      <CampoSelecao label="Prioridade" valor={prioridades.find(p => p.value === form.prioridade)?.label} onPress={() => setSeletor('prioridade')} error={erros.prioridade} />
      <TextField label="Instruções" value={form.instrucoes} placeholder="Indique as instruções para o operador" multiline numberOfLines={3} onChangeText={v => alterar('instrucoes', v)} />
      {operador && campo && (form.ambito === 'campo' || parcela) && <Notice tone="success">{operador.nome} pertence à {empresa.nome} A tarefa ficará associada {form.ambito === 'campo' ? `ao campo ${campo.nome}` : form.ambito === 'parcela' ? `à parcela ${parcela?.nome.split(' · ')[0]}` : 'à plantação selecionada'}.</Notice>}
      <Button label="Atribuir tarefa" icon={<Icon name="send" color={colors.surface} />} onPress={submeter} />
    </AgricultorScreen>
    {seletor && <SeletorModal key={seletor} title={titulosSeletor[seletor]} subtitle={seletor === 'parcelaId' ? `${campo?.nome || ''} · ${parcelas.length} parcelas` : undefined} opcoes={opcoesSeletor} valor={form[seletor]} onClose={() => setSeletor(null)} onConfirm={valor => {
      if (seletor === 'prioridade') {
        const prioridade = prioridades.find(p => p.value === valor)?.value;
        if (prioridade) alterar('prioridade', prioridade);
      } else alterar(seletor, valor);
      setSeletor(null);
    }} />}
  </>;
}
const styles = StyleSheet.create({ operators: { gap: 8 }, row: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 }, column: { flex: 1, minWidth: 130 } });
