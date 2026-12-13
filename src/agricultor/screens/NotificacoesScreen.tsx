import { useNavegacao } from '../../navegacao/NavegacaoContext';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '../../components/AppText';
import { Notice } from '../../components/Notice';
import { colors } from '../../theme';
import { AgricultorScreen } from '../components/AgricultorScreen';
import { Filtros } from '../components/Filtros';
import { NotificacaoCard } from '../components/NotificacaoCard';
import { agricultora, empresa, hojeDemonstracao } from '../constants/demonstracao';
import { useAgricultor } from '../hooks/useAgricultor';

export function NotificacoesScreen() {
  const navegacao = useNavegacao();
  const [filtro, setFiltro] = useState<'todas' | 'naoLidas'>('todas');
  const { notificacoes, marcarComoLidas } = useAgricultor();
  const daEmpresa = notificacoes.filter(n => n.empresaId === empresa.id);
  const naoLidas = daEmpresa.filter(n => !n.lida).length;
  const visiveis = daEmpresa.filter(n => filtro === 'todas' || !n.lida);
  const datas = [...new Set(visiveis.map(n => n.data))].sort().reverse();
  return <AgricultorScreen title="Alertas" subtitle={`${agricultora.nome} · ${empresa.nome}`} aba="Alertas">
    <Filtros label="Filtrar notificações" valor={filtro} onChange={setFiltro} opcoes={[{ value: 'todas', label: 'Todas' }, { value: 'naoLidas', label: `Não lidas (${naoLidas})` }]} />
    <View style={styles.row}><AppText variant="subtitle" style={styles.grow}>{visiveis.some(n => n.data === hojeDemonstracao) ? 'Hoje' : 'Notificações'}</AppText>
      <Pressable accessibilityRole="button" accessibilityState={{ disabled: naoLidas === 0 }} disabled={naoLidas === 0} onPress={marcarComoLidas} style={styles.mark}><AppText variant="caption" color={naoLidas ? colors.primaryMain : colors.secondary}>Marcar como lidas</AppText></Pressable>
    </View>
    {datas.map((data, i) => <View style={styles.group} key={data}>
      {!(i === 0 && data === hojeDemonstracao) && <AppText variant="subtitle">{data === '2026-10-10' ? 'Ontem' : data}</AppText>}
      {visiveis.filter(n => n.data === data).map(n => <Pressable key={n.id} accessibilityRole="button" onPress={() => {
        if (n.categoria === 'Alerta de sensor') navegacao.abrir({ nome: 'historico', campoId: 'quinta-da-veiga', parcelaId: 'P01' });
        else navegacao.abrirAba('tarefas');
      }}><NotificacaoCard notificacao={n} /></Pressable>)}
    </View>)}
    {visiveis.length === 0 && <AppText accessibilityLiveRegion="polite" color={colors.secondary}>Não existem notificações não lidas.</AppText>}
    <Notice tone="success">Esta caixa apresenta conclusões e alterações da sua empresa, para o perfil Agricultor.</Notice>
  </AgricultorScreen>;
}
const styles = StyleSheet.create({ row: { flexDirection: 'row', alignItems: 'center', gap: 12 }, grow: { flex: 1 }, mark: { minHeight: 44, justifyContent: 'center' }, group: { gap: 16 } });
