import { useNavegacao } from '../../../navegacao/NavegacaoContext';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Line } from 'react-native-svg';
import { AppText } from '../../../components/AppText';
import { Card } from '../../../components/Card';
import { StatusBadge } from '../../../components/StatusBadge';
import { colors, control, radius, space } from '../../../theme';
import { CampoIcon, type CampoIconName } from '../components/CampoIcon';
import { CamposScreen } from '../components/CamposScreen';
import { FiltrosCampos, PesquisaCampos } from '../components/PesquisaCampos';
import { empresaDemonstracao, filtrarCampos, quintaDaVeiga, resumoCampo, type FiltroCampo } from '../constants/demonstracao';

import { useCampos } from '../hooks/useCampos';

const locais = [
  { nome: 'VINHAIS', x: 16, y: 26 },
  { nome: 'BRAGANÇA', x: 190, y: 112 },
  { nome: 'MIRANDELA', x: 24, y: 300 },
];

export function MapaGlobalScreen() {
  const navegacao = useNavegacao();
  const [busca, setBusca] = useState('');
  const [filtro, setFiltro] = useState<FiltroCampo>('todos');
  const [filtrosVisiveis, setFiltrosVisiveis] = useState(true);
  const [campoId, setCampoId] = useState<string>(quintaDaVeiga.id);
  const [zoom, setZoom] = useState(1);
  const [largura, setLargura] = useState(0);
  const { campos: todos } = useCampos();
  const campos = filtrarCampos(busca, filtro, todos);
  const selecionado = campos.find(campo => campo.id === campoId) ?? campos[0];
  const escala = largura / 350;

  function recentralizar() {
    setZoom(1);
    setCampoId(quintaDaVeiga.id);
  }

  return (
    <CamposScreen title="Mapa global" subtitle={`${empresaDemonstracao} · Todos os ${todos.length} campos`} aba="Mapa">
      <PesquisaCampos valor={busca} onChange={setBusca} placeholder="Pesquisar campos" filtrosVisiveis={filtrosVisiveis} alternarFiltros={() => setFiltrosVisiveis(atual => !atual)} />
      {filtrosVisiveis && <FiltrosCampos filtro={filtro} onChange={setFiltro} />}
      <View style={styles.map} onLayout={event => setLargura(event.nativeEvent.layout.width)}>
        <View style={[StyleSheet.absoluteFill, { transform: [{ scale: zoom }] }]}>
          <Svg width="100%" height="100%" viewBox="0 0 350 365" preserveAspectRatio="none" accessible={false}>
            <Line x1="-10" y1="42" x2="350" y2="255" stroke={colors.surface} strokeWidth="6" />
            <Line x1="-8" y1="286" x2="358" y2="63" stroke={colors.surface} strokeWidth="7" />
            <Line x1="90" y1="369" x2="144" y2="-8" stroke={colors.surface} strokeWidth="8" />
            <Line x1="205" y1="371" x2="325" y2="0" stroke="#B3DEEB" strokeWidth="18" />
          </Svg>
          {largura > 0 && locais.map(({ nome, x, y }) => (
            <AppText key={nome} variant="caption" color={colors.secondary} style={[styles.positioned, { left: x * escala, top: y }]}>{nome}</AppText>
          ))}
          {largura > 0 && campos.map(campo => {
            if (!campo.marcador) return null;
            const ativo = selecionado?.id === campo.id;
            return (
              <Pressable key={campo.id} accessibilityRole="button" accessibilityLabel={campo.nome} accessibilityState={{ selected: ativo }} onPress={() => setCampoId(campo.id)} style={[styles.marker, ativo && styles.activeMarker, { left: campo.marcador.x * escala, top: campo.marcador.y }]}>
                <CampoIcon name={ativo ? 'marcadorAtivo' : 'marcador'} />
                <AppText variant="caption" color={ativo ? colors.surface : colors.primaryDark}>{campo.nome}</AppText>
              </Pressable>
            );
          })}
        </View>
        <AppText variant="caption" color={colors.secondary} style={styles.legend}>Mapa ilustrativo · Norte ↑</AppText>
        <View style={styles.controls}>
          <ControleMapa label="Ampliar mapa" icon="ampliar" disabled={zoom >= 1.3} onPress={() => setZoom(atual => Math.min(1.3, atual + 0.15))} />
          <ControleMapa label="Reduzir mapa" icon="reduzir" disabled={zoom <= 1} onPress={() => setZoom(atual => Math.max(1, atual - 0.15))} />
          <ControleMapa label="Recentralizar mapa" icon="centrar" onPress={recentralizar} />
        </View>
      </View>
      {selecionado ? (
        <Card style={styles.card}>
          <View style={styles.row}>
            <AppText variant="subtitle" style={styles.cardTitle}>{selecionado.nome}</AppText>
            <StatusBadge label={selecionado.alerta ? 'Rega pendente' : 'Ativo'} tone={selecionado.alerta ? 'warning' : 'success'} />
          </View>
          <AppText color={colors.secondary}>{resumoCampo(selecionado)}</AppText>
          <Pressable accessibilityRole="button" onPress={() => navegacao.abrir({ nome: 'campo', campoId: selecionado.id })} style={[styles.row, styles.link]}>
            <AppText variant="action">Abrir dashboard do campo</AppText><CampoIcon name="seta" />
          </Pressable>
        </Card>
      ) : <AppText color={colors.secondary}>Nenhum campo corresponde à pesquisa.</AppText>}
      <AppText variant="caption" color={colors.secondary}>{todos.reduce((total, campo) => total + campo.area, 0).toFixed(1).replace('.', ',')} ha no total · Apenas campos da sua empresa</AppText>
    </CamposScreen>
  );
}

function ControleMapa({ label, icon, onPress, disabled }: { label: string; icon: CampoIconName; onPress: () => void; disabled?: boolean }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled }} disabled={disabled} onPress={onPress} style={[styles.control, disabled && styles.disabled]}>
      <CampoIcon name={icon} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  map: { height: 365, overflow: 'hidden', borderRadius: 20, backgroundColor: '#EEF1E7' },
  positioned: { position: 'absolute' },
  marker: { position: 'absolute', flexDirection: 'row', alignItems: 'center', gap: space.xs, minHeight: control.touch, paddingHorizontal: space.sm, borderRadius: radius.button, backgroundColor: colors.surface },
  activeMarker: { backgroundColor: colors.primaryDark },
  legend: { position: 'absolute', bottom: space.xs, left: space.md },
  controls: { position: 'absolute', right: space.sm, bottom: space.md, borderRadius: radius.input, backgroundColor: colors.surface },
  control: { height: control.touch, width: control.touch, alignItems: 'center', justifyContent: 'center' },
  disabled: { opacity: 0.45 },
  card: { gap: space.md },
  row: { flexDirection: 'row', gap: space.sm, alignItems: 'center', justifyContent: 'space-between' },
  cardTitle: { flex: 1 },
  link: { borderTopWidth: 1, borderColor: colors.divider, paddingTop: space.md, minHeight: control.touch },
});
