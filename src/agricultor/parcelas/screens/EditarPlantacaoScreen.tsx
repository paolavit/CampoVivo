import { useNavegacao } from '../../../navegacao/NavegacaoContext';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '../../../components/AppText';
import { Button } from '../../../components/Button';
import { Notice } from '../../../components/Notice';
import { StatusBadge } from '../../../components/StatusBadge';
import { TextField } from '../../../components/TextField';
import { colors, space } from '../../../theme';
import { CamposScreen } from '../../campos/components/CamposScreen';
import { PainelCampo } from '../../campos/components/PainelCampo';
import { SeletorParcela } from '../components/ControlesParcela';
import { ParcelaIcon } from '../components/ParcelaIcon';
import { p01, quintaDaVeiga, tiposCultivo } from '../constants/demonstracao';
import type { EstadoCrescimento, EstadoSaude } from '../dtos/CriarPlantacaoDTO';
import { useParcelas } from '../hooks/useParcelas';
import { validarPlantacao, type ErrosPlantacao, type FormularioPlantacao } from '../validators/validarPlantacao';

const formulario: FormularioPlantacao = {
  parcelaId: p01.id,
  tipoCultivoId: tiposCultivo[0].id,
  dataPlantacao: '12/08/2026',
  previsaoColheita: '20/11/2026',
  estadoCrescimento: 'Crescimento vegetativo',
  estadoSaude: 'Saudável',
  notas: 'Folhagem uniforme. Acompanhar humidade após a rega.',
};

const crescimentos: readonly EstadoCrescimento[] = ['Plantação', 'Germinação', 'Crescimento vegetativo', 'Maturação'];
const saudes: readonly EstadoSaude[] = ['Saudável', 'Em observação', 'Com alerta'];

const opcoesCrescimento = crescimentos.map(valor => ({ valor, label: valor }));
const opcoesSaude = saudes.map(valor => ({ valor, label: valor }));
const opcoesTipos = tiposCultivo.map(tipo => ({ valor: tipo.id, label: tipo.nome }));

type Acao = 'arquivarPlantacao' | 'eliminarPlantacao';

export function EditarPlantacaoScreen({ criar = false, campoId = quintaDaVeiga.id, parcelaId = p01.id }: { criar?: boolean; campoId?: string; parcelaId?: string }) {
  const navegacao = useNavegacao();
  const [form, setForm] = useState<FormularioPlantacao>(criar
    ? { parcelaId, tipoCultivoId: '', dataPlantacao: '', previsaoColheita: '', estadoCrescimento: '', estadoSaude: '', notas: '' }
    : { ...formulario, parcelaId });
  const [erros, setErros] = useState<ErrosPlantacao>({});
  const [acao, setAcao] = useState<Acao>();
  const { registrarDTO, parcelasLocais, atualizarPlantacao } = useParcelas();
  const parcelas = parcelasLocais.filter(item => item.campoId === campoId && !item.eliminada);
  const original = parcelas.find(item => item.id === parcelaId);
  const parcela = parcelas.find(item => item.id === form.parcelaId);
  const parcelaDaAcao = criar ? parcela : original;
  const ocupada = Boolean(parcela?.plantacaoId && (criar || parcela.plantacaoId !== original?.plantacaoId));
  const erroOcupada = ocupada ? `A parcela ${form.parcelaId} já tem uma plantação ativa (${parcela?.nome}). Arquive ou elimine a plantação atual antes de criar outra.` : undefined;
  const rotuloAcao = acao === 'arquivarPlantacao' ? 'Arquivar' : 'Eliminar';

  const opcoesParcelas = parcelas.map(item => ({
    valor: item.id,
    label: item.plantacaoId && (criar || item.id !== parcelaId)
      ? `${item.id} · ${item.nome} (ocupada)`
      : `${item.id} · ${item.id === p01.id ? quintaDaVeiga.nome : item.nome}`,
  }));

  function alterar<K extends keyof FormularioPlantacao>(chave: K, valor: FormularioPlantacao[K]) {
    setForm(atual => ({ ...atual, [chave]: valor }));
    setErros(atuais => ({ ...atuais, [chave]: undefined }));
  }

  function guardar() {
    const resultado = validarPlantacao(form, { parcelas, tipos: tiposCultivo, plantacaoId: criar ? undefined : original?.plantacaoId });
    if ('erros' in resultado) {
      setErros(resultado.erros);
      return;
    }

    setErros({});
    if (criar) {
      registrarDTO('criarPlantacao', resultado.dto);
      atualizarPlantacao(resultado.dto.parcelaId, `plantacao-${resultado.dto.parcelaId}`);
    } else if (original?.plantacaoId) {
      registrarDTO('editarPlantacao', { ...resultado.dto, plantacaoId: original.plantacaoId });
    }
    navegacao.voltar();
  }

  function confirmarAcao() {
    if (!acao || !parcelaDaAcao?.plantacaoId) return;
    registrarDTO(acao, { plantacaoId: parcelaDaAcao.plantacaoId });
    atualizarPlantacao(parcelaDaAcao.id);
    setAcao(undefined);
    navegacao.voltar();
  }

  return (
    <>
      <CamposScreen title={criar ? 'Nova plantação' : 'Editar plantação'} subtitle={criar ? `${quintaDaVeiga.nome} · Validação da parcela` : 'Mesmo modelo para criar numa parcela livre'} detalhe>
        {parcelaDaAcao?.plantacaoId && <View style={styles.summary}><AppText variant="action">Plantação atual · {parcelaDaAcao.nome}</AppText><StatusBadge label="Ativa" tone="success" /></View>}
        <View style={styles.fieldGroup}>
          <SeletorParcela label="Parcela" valor={form.parcelaId} opcoes={opcoesParcelas} selecionar={valor => alterar('parcelaId', valor)} invalido={ocupada} erro={ocupada ? undefined : erros.parcelaId} />
          {erroOcupada && <Notice tone="danger" textVariant="caption" icon={<ParcelaIcon name="avisoEliminar" />}>{erroOcupada}</Notice>}
          <AppText variant="caption" color={colors.secondary}>Na criação, selecione uma parcela livre, como P04.</AppText>
        </View>
        <SeletorParcela label="Tipo de cultivo" valor={form.tipoCultivoId} opcoes={opcoesTipos} selecionar={valor => alterar('tipoCultivoId', valor)} erro={erros.tipoCultivoId} />
        <View style={styles.row}>
          <View style={styles.grow}><TextField label="Data de plantação" placeholder="DD/MM/AAAA" value={form.dataPlantacao} onChangeText={valor => alterar('dataPlantacao', valor)} error={erros.dataPlantacao} /></View>
          <View style={styles.grow}><TextField label="Colheita prevista" placeholder="DD/MM/AAAA" value={form.previsaoColheita} onChangeText={valor => alterar('previsaoColheita', valor)} error={erros.previsaoColheita} /></View>
        </View>
        <SeletorParcela label="Estado de crescimento" valor={form.estadoCrescimento} opcoes={opcoesCrescimento} selecionar={valor => alterar('estadoCrescimento', valor)} erro={erros.estadoCrescimento} />
        <SeletorParcela label="Estado de saúde" valor={form.estadoSaude} opcoes={opcoesSaude} selecionar={valor => alterar('estadoSaude', valor)} erro={erros.estadoSaude} />
        <TextField label="Notas" value={form.notas} onChangeText={valor => alterar('notas', valor)} multiline numberOfLines={3} />
        <Notice tone="success" textVariant="caption" icon={<ParcelaIcon name="info" />}>Só uma plantação ativa por parcela. Arquive a atual antes de iniciar outra.</Notice>
        <Button label={criar ? 'Criar plantação' : 'Guardar plantação'} icon={<ParcelaIcon name="guardar" />} disabled={ocupada} onPress={guardar} />
        {parcelaDaAcao?.plantacaoId && (
          <View style={styles.row}>
            <View style={styles.grow}><Button label="Arquivar" variant="outline" onPress={() => setAcao('arquivarPlantacao')} /></View>
            <View style={styles.grow}><Button label="Eliminar" variant="danger" icon={<ParcelaIcon name="eliminar" />} onPress={() => setAcao('eliminarPlantacao')} /></View>
          </View>
        )}
        <AppText variant="caption" color={colors.secondary}>As observações do operador atualizam o acompanhamento desta plantação.</AppText>
      </CamposScreen>
      {acao && (
        <PainelCampo title={`${rotuloAcao} plantação?`} fechar={() => setAcao(undefined)}>
          <AppText>{parcelaDaAcao?.nome} · {parcelaDaAcao?.id}</AppText>
          <Button label={`${rotuloAcao} plantação`} variant={acao === 'eliminarPlantacao' ? 'danger' : 'primary'} onPress={confirmarAcao} />
          <Button label="Cancelar" variant="outline" onPress={() => setAcao(undefined)} />
        </PainelCampo>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  summary: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.sm },
  fieldGroup: { gap: space.xs },
  row: { flexDirection: 'row', gap: space.md },
  grow: { flex: 1, minWidth: 0 },
});
