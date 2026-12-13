import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Line, Polyline, Text } from 'react-native-svg';
import { AppText } from '../../../components/AppText';
import { Card } from '../../../components/Card';
import { StatusBadge } from '../../../components/StatusBadge';
import { colors, space } from '../../../theme';
import { CamposScreen } from '../../campos/components/CamposScreen';
import { useCampos } from '../../campos/hooks/useCampos';
import { useParcelas } from '../hooks/useParcelas';
import { p01, quintaDaVeiga } from '../constants/demonstracao';
import { AbasParcela, Filtros } from '../components/ControlesParcela';
import { MedicaoParcela } from '../components/CartoesParcela';
import { ParcelaIcon } from '../components/ParcelaIcon';

const periodos = ['7 dias', '30 dias', 'Época'] as const;
type Periodo = typeof periodos[number];

const series = {
  '7 dias': { intervalo: '5–11 out. 2026', rotulos: ['05', '06', '07', '08', '09', '10', '11'], valores: [26, 40, 30, 16, 65, 54, 42] },
  '30 dias': { intervalo: '12 set.–11 out. 2026', rotulos: ['12/09', '17/09', '22/09', '27/09', '02/10', '07/10', '11/10'], valores: [37, 44, 41, 32, 51, 30, 42] },
  'Época': { intervalo: '12 ago.–11 out. 2026', rotulos: ['12/08', '22/08', '01/09', '11/09', '21/09', '01/10', '11/10'], valores: [52, 43, 36, 39, 54, 44, 42] },
} satisfies Record<Periodo, { intervalo: string; rotulos: string[]; valores: number[] }>;

const etapas = [
  ['Plantação', '12 ago. · Batatas plantadas em P01'],
  ['Germinação', '26 ago. · Primeiros rebentos observados'],
  ['Crescimento · 65%', '11 out. · Saudável · João Martins'],
  ['Colheita prevista', '20 nov. · Estimativa por confirmar'],
];

const corHumidade = '#096D99';

export function EstatisticasParcelaScreen({ campoId = quintaDaVeiga.id, parcelaId = p01.id }: { campoId?: string; parcelaId?: string }) {
  const campo = useCampos().campos.find(item => item.id === campoId);
  const parcela = useParcelas().parcelasLocais.find(item => item.id === parcelaId);
  const [periodo, setPeriodo] = useState<Periodo>('7 dias');
  const { intervalo, rotulos, valores } = series[periodo];
  const media = Math.round(valores.reduce((soma, leitura) => soma + leitura, 0) / valores.length);

  return (
    <CamposScreen title="Estatísticas" subtitle={`${parcelaId} · ${parcela?.nome ?? p01.nome} · ${campo?.nome ?? quintaDaVeiga.nome}`} detalhe>
      <AbasParcela selecionada="Sensores" campoId={campoId} parcelaId={parcelaId} />
      <View style={styles.between}><AppText variant="subtitle" style={styles.grow}>Sensores e crescimento</AppText><StatusBadge label="Dados simulados" tone="info" /></View>
      <Filtros opcoes={periodos} selecionado={periodo} selecionar={setPeriodo} />
      <Card style={styles.card}>
        <View style={styles.between}><AppText variant="action">Humidade do solo</AppText><AppText variant="subtitle" color={corHumidade}>{valores.at(-1)}%</AppText></View>
        <AppText variant="caption" color={colors.secondary}>{intervalo} · Média de {media}%</AppText>
        <GraficoHumidade periodo={periodo} rotulos={rotulos} valores={valores} />
        <AppText variant="caption" color={corHumidade}>● Humidade (%) · Intervalo ideal: 35–55%</AppText>
      </Card>
      <View style={styles.row}>
        <MedicaoParcela icon="humidadeStats" valor="42%" legenda="Humidade atual" />
        <MedicaoParcela icon="temperaturaStats" valor="18 °C" legenda="Temperatura" />
      </View>
      <Card style={styles.card}>
        <AppText variant="subtitle">Evolução da plantação</AppText>
        {etapas.map(([titulo, descricao], indice) => (
          <View key={titulo} style={styles.row}>
            <ParcelaIcon name={indice === etapas.length - 1 ? 'etapaFutura' : 'etapa'} />
            <View style={styles.grow}><AppText variant="action">{titulo}</AppText><AppText variant="caption" color={colors.secondary}>{descricao}</AppText></View>
          </View>
        ))}
      </Card>
      <AppText variant="caption" color={colors.secondary}>Valores ilustrativos, sem ligação a sensores reais.</AppText>
    </CamposScreen>
  );
}

function GraficoHumidade({ periodo, rotulos, valores }: { periodo: Periodo; rotulos: string[]; valores: number[] }) {
  const [largura, setLargura] = useState(0);
  const escala = largura / 318;
  const pontos = valores.map((valor, i) => `${37 + i * 45},${208 - valor * 2.8}`).join(' ');

  return (
    <View accessible accessibilityRole="image" accessibilityLabel={`Gráfico de humidade, ${periodo}: ${valores.join(', ')} por cento.`} onLayout={event => setLargura(event.nativeEvent.layout.width)} style={{ height: 210 * escala }}>
      {largura > 0 && (
        <View style={[styles.plot, { transform: [{ scale: escala }] }]}>
          <Svg width={318} height={210}>
            {[60, 40, 20].map(valor => {
              const y = 206 - valor * 2.8;
              return <Line key={valor} x1={36} x2={318} y1={y} y2={y} stroke={colors.divider} />;
            })}
            {[60, 40, 20].map(valor => <Text key={valor} x={0} y={210 - valor * 2.8} fontFamily="InterRegular" fontSize={12} fill={colors.secondary}>{valor}%</Text>)}
            {rotulos.map((rotulo, i) => <Text key={rotulo} x={37 + i * 45} y={190} textAnchor="middle" fontFamily="InterRegular" fontSize={12} fill={colors.secondary}>{rotulo}</Text>)}
            {periodo !== '7 dias' && <Polyline points={pontos} stroke={colors.blue} strokeWidth={3} strokeLinejoin="round" fill="none" />}
          </Svg>
          {periodo === '7 dias' && <View style={styles.serie}><ParcelaIcon name="serie" /></View>}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.sm },
  grow: { flex: 1 },
  card: { padding: space.lg, gap: space.md, borderRadius: 20 },
  plot: { width: 318, height: 210, transformOrigin: 'top left' },
  serie: { position: 'absolute', left: 36.5, top: 18.8 },
});
