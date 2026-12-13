import { useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import Svg, { Circle, Polygon, Polyline } from 'react-native-svg';
import { AppText } from '../../../components/AppText';
import { Button } from '../../../components/Button';
import { Notice } from '../../../components/Notice';
import { TextField } from '../../../components/TextField';
import { colors, radius, space } from '../../../theme';
import type { Coordenada } from '../dtos/ConfirmarCoordenadasDTO';
import { validarCoordenadas } from '../validators/validarCoordenadas';
import { CampoIcon } from './CampoIcon';
import { PainelCampo } from './PainelCampo';

const mapaBase = require('../../../assets/campos/mapaBase.png');

export function CoordenadasCampo({ iniciais, confirmarPontos, fechar }: {
  iniciais?: Coordenada[];
  confirmarPontos: (pontos: Coordenada[]) => void;
  fechar: () => void;
}) {
  const [valores, setValores] = useState(iniciais?.map(ponto => `${ponto.latitude}; ${ponto.longitude}`) ?? ['', '', '']);
  const { pontos, erros, erroArea, valido } = validarCoordenadas(valores);

  function confirmar() {
    if (!valido) return;
    confirmarPontos(pontos);
    fechar();
  }

  return (
    <PainelCampo title="Adicionar coordenadas" fechar={fechar}>
      <Notice tone="success" textVariant="caption" icon={<CampoIcon name="infoVerde" />}>Insira pelo menos 3 pontos para formar o polígono do campo no mapa.</Notice>
      <View style={styles.row}><AppText variant="action">Pré-visualização</AppText><CampoIcon name="pinoPrevia" /></View>
      <PreviaCoordenadas pontos={pontos} fecharContorno={valido} />
      <View>
        <AppText>Adicione os pontos pela ordem do contorno.</AppText>
        <AppText variant="caption" color={colors.secondary}>{'Latitude; longitude em graus decimais.\nEx.: 41,806; -6,757 · * Campos obrigatórios'}</AppText>
      </View>
      {valores.map((valor, indice) => (
        <TextField
          key={indice}
          label={`Coordenada ${indice + 1}${indice < 3 ? ' *' : ''}`}
          placeholder="Latitude; longitude"
          autoCapitalize="none"
          autoCorrect={false}
          value={valor}
          error={valor.trim() ? erros[indice] : undefined}
          onChangeText={texto => setValores(atual => atual.map((item, posicao) => posicao === indice ? texto : item))}
        />
      ))}
      <Button label="Adicionar coordenada" variant="outline" icon={<CampoIcon name="adicionar" />} onPress={() => setValores(atual => [...atual, ''])} />
      <View accessibilityLiveRegion="polite">
        <AppText variant="caption" color={colors.secondary}>{pontos.length} de {valores.length} pontos válidos</AppText>
        {erroArea && <AppText variant="caption" color={colors.dangerText}>{erroArea}</AppText>}
        {pontos.length < 3 && <AppText variant="caption" color={colors.secondary}>Preencha os 3 pontos obrigatórios para confirmar.</AppText>}
      </View>
      <Button label="Confirmar coordenadas" onPress={confirmar} disabled={!valido} />
      <Button label="Cancelar" variant="outline" onPress={fechar} />
    </PainelCampo>
  );
}

function PreviaCoordenadas({ pontos, fecharContorno }: { pontos: Coordenada[]; fecharContorno: boolean }) {
  const latitudes = pontos.map(ponto => ponto.latitude);
  const longitudes = pontos.map(ponto => ponto.longitude);
  const sul = Math.min(...latitudes);
  const norte = Math.max(...latitudes);
  const oeste = Math.min(...longitudes);
  const leste = Math.max(...longitudes);
  const escala = Math.min(260 / (leste - oeste || 1), 102 / (norte - sul || 1));
  const posicoes = pontos.map(({ latitude, longitude }) => ({
    x: 150 + (longitude - (oeste + leste) / 2) * escala,
    y: 70 - (latitude - (sul + norte) / 2) * escala,
  }));
  const contorno = posicoes.map(ponto => `${ponto.x},${ponto.y}`).join(' ');

  return (
    <View style={styles.map}>
      <Image source={mapaBase} style={styles.image} resizeMode="cover" />
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        <Svg width="100%" height="100%" viewBox="0 0 300 140" accessible={false}>
          {fecharContorno ? <Polygon points={contorno} fill={colors.primaryTint} fillOpacity={0.7} stroke={colors.primaryDark} strokeWidth={2} />
            : posicoes.length > 1 && <Polyline points={contorno} fill="none" stroke={colors.primaryDark} strokeWidth={2} />}
          {posicoes.map(ponto => <Circle key={`${ponto.x},${ponto.y}`} cx={ponto.x} cy={ponto.y} r={4} fill={colors.primaryDark} />)}
        </Svg>
      </View>
      {pontos.length === 0 && <AppText variant="caption" color={colors.secondary} style={styles.mapLabel}>Aguardando coordenadas</AppText>}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  map: { height: 170, borderRadius: radius.input, overflow: 'hidden', backgroundColor: colors.background },
  image: { width: '100%', height: '100%' },
  mapLabel: { position: 'absolute', right: space.sm, bottom: space.sm, backgroundColor: colors.surface, borderRadius: 999, paddingHorizontal: space.sm, paddingVertical: space.xs },
});
