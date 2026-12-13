import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '../../../components/AppText';
import { Card } from '../../../components/Card';
import { StatusBadge } from '../../../components/StatusBadge';
import { colors, space, type StatusTone } from '../../../theme';
import { CamposScreen } from '../../campos/components/CamposScreen';
import { useCampos } from '../../campos/hooks/useCampos';
import { useParcelas } from '../hooks/useParcelas';
import { p01, quintaDaVeiga } from '../constants/demonstracao';
import { AbasParcela, Filtros } from '../components/ControlesParcela';

const filtros = ['Tudo', 'Observações', 'Tarefas'] as const;
const historico = [
  { mes: 'Outubro 2026', eventos: [
    { tipo: 'Observação', titulo: 'Crescimento vegetativo · 65%', descricao: 'Folhas saudáveis, solo húmido sem encharcamento. Foto anexada.', data: '11 out. · 16:20 · João Martins', filtro: 'Observações', tom: 'success' },
    { tipo: 'Tarefa concluída', titulo: 'Rega concluída', descricao: 'Rega de 30 minutos com gotejamento verificado.', data: '11 out. · 16:05 · João Martins', filtro: 'Tarefas', tom: 'success' },
    { tipo: 'Alerta de sensor', titulo: 'Humidade abaixo de 35%', descricao: 'Leitura do sensor S-P01 às 07:00. Rega antecipada.', data: '09 out. · 07:00 · Sensor', tom: 'warning' },
    { tipo: 'Plantação', titulo: 'Estado atualizado', descricao: 'De “Emergência” para “Crescimento vegetativo”.', data: '02 out. · 10:12 · Ana Rodrigues', tom: 'info' },
  ] },
  { mes: 'Agosto 2026', eventos: [
    { tipo: 'Plantação', titulo: 'Plantação criada · Batatas', descricao: 'Semeadura de batata Agria em 3,2 ha. Colheita prevista para 20 nov. 2026.', data: '12 ago. · 09:30 · Ana Rodrigues', tom: 'info' },
  ] },
] satisfies { mes: string; eventos: { tipo: string; titulo: string; descricao: string; data: string; filtro?: 'Observações' | 'Tarefas'; tom: StatusTone }[] }[];

export function HistoricoParcelaScreen({ campoId = quintaDaVeiga.id, parcelaId = p01.id }: { campoId?: string; parcelaId?: string }) {
  const campo = useCampos().campos.find(item => item.id === campoId);
  const parcela = useParcelas().parcelasLocais.find(item => item.id === parcelaId);
  const [filtro, setFiltro] = useState<(typeof filtros)[number]>('Tudo');

  return (
    <CamposScreen title={`${parcelaId} · ${parcela?.nome ?? p01.nome}`} subtitle={`${campo?.nome ?? quintaDaVeiga.nome} · Histórico da parcela`} detalhe>
      <AbasParcela selecionada="Histórico" campoId={campoId} parcelaId={parcelaId} />
      <Filtros opcoes={filtros} selecionado={filtro} selecionar={setFiltro} />
      {parcelaId !== p01.id && <AppText>Sem registos no histórico desta parcela.</AppText>}
      {parcelaId === p01.id && historico.map(({ mes, eventos }) => {
        const visiveis = eventos.filter(evento => filtro === 'Tudo' || evento.filtro === filtro);
        if (!visiveis.length) return null;
        return (
          <View key={mes} style={styles.month}>
            <AppText variant="action" color={colors.secondary}>{mes}</AppText>
            {visiveis.map(evento => (
              <Card key={evento.titulo} style={styles.card}>
                <StatusBadge label={evento.tipo} tone={evento.tom} />
                <AppText variant="action">{evento.titulo}</AppText>
                <AppText>{evento.descricao}</AppText>
                <AppText variant="caption" color={colors.secondary}>{evento.data}</AppText>
              </Card>
            ))}
          </View>
        );
      })}
    </CamposScreen>
  );
}

const styles = StyleSheet.create({ month: { gap: space.lg }, card: { gap: space.md, padding: space.lg, borderRadius: 20 } });
