import { useNavegacao } from '../../navegacao/NavegacaoContext';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '../../components/AppText';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { colors } from '../../theme';
import { AgricultorScreen } from '../components/AgricultorScreen';
import { Filtros } from '../components/Filtros';
import { Icon } from '../components/Icon';
import { TarefaCard } from '../components/TarefaCard';
import { useAgricultor } from '../hooks/useAgricultor';
import { catalogo, empresa, hojeDemonstracao } from '../constants/demonstracao';
import { estados } from '../constants/opcoes';
import type { EstadoTarefa } from '../types/DadosAgricultor';

export function TarefasScreen() {
  const navegacao = useNavegacao();
  const { tarefasDaEmpresa: tarefas, operadores } = useAgricultor();
  const [estado, setEstado] = useState<EstadoTarefa>('pendente');
  const visiveis = tarefas.filter(t => t.estado === estado).sort((a, b) => `${a.data} ${a.hora}`.localeCompare(`${b.data} ${b.hora}`));
  const datas = [...new Set(visiveis.map(t => t.data))];
  function rotuloData(data: string) {
    if (data === hojeDemonstracao) return 'Hoje';
    if (data === '2026-10-12') return 'Amanhã';
    const [ano, mes, dia] = data.split('-');
    return `${dia}/${mes}/${ano}`;
  }
  return <AgricultorScreen title="Tarefas da empresa" subtitle={`${empresa.nome} · Domingo, 11 outubro`} aba="Tarefas">
    <View style={styles.summary}>{estados.map(e => <Card key={e.value} style={styles.metric}>
      <Icon name={e.value === 'concluida' ? 'check' : e.value === 'emCurso' ? 'clock' : 'tasks'} size={18} />
      <AppText variant="subtitle">{tarefas.filter(t => t.estado === e.value).length}</AppText><AppText variant="caption" color={colors.secondary}>{e.plural}</AppText>
    </Card>)}</View>
    <Filtros label="Estado das tarefas" opcoes={estados.map(e => ({ value: e.value, label: e.plural }))} valor={estado} onChange={setEstado} />
    {datas.map((data, index) => <View key={data} style={styles.group}>
      <View style={styles.row}><AppText variant="subtitle" style={styles.grow}>{rotuloData(data)}</AppText>{index === 0 && <AppText variant="caption" color={colors.primaryMain}>Por prazo</AppText>}</View>
      {visiveis.filter(t => t.data === data).map(t => <TarefaCard key={t.id} tarefa={t}
        campo={catalogo.campos.find(c => c.id === t.campoId)?.nome || ''}
        operador={operadores.find(o => o.id === t.operadorId)?.nome || ''}
        prazo={`${data === hojeDemonstracao ? 'Hoje' : rotuloData(data)}, ${t.hora}`} />)}
    </View>)}
    {visiveis.length === 0 && <AppText color={colors.secondary}>Não existem tarefas neste estado.</AppText>}
    <Button label="Nova tarefa" icon={<Icon name="plus" color={colors.surface} />} onPress={() => navegacao.abrir({ nome: 'criarTarefa' })} />
    <AppText variant="caption" color={colors.secondary} style={styles.center}>Tarefas atribuídas apenas a operadores da sua empresa.</AppText>
  </AgricultorScreen>;
}
const styles = StyleSheet.create({ summary: { flexDirection: 'row', gap: 10 }, metric: { flex: 1, padding: 12, gap: 8 }, group: { gap: 16 }, row: { flexDirection: 'row', alignItems: 'center', gap: 8 }, grow: { flex: 1 }, center: { textAlign: 'center' } });
