import { useNavegacao } from '../../../navegacao/NavegacaoContext';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '../../../components/AppText';
import { Button } from '../../../components/Button';
import { Card } from '../../../components/Card';
import { Notice } from '../../../components/Notice';
import { StatusBadge } from '../../../components/StatusBadge';
import { colors, control, radius, space } from '../../../theme';
import { CamposScreen } from '../../campos/components/CamposScreen';
import { Filtros, PesquisaParcela } from '../components/ControlesParcela';
import { ParcelaIcon } from '../components/ParcelaIcon';
import { useCampos } from '../../campos/hooks/useCampos';
import { useParcelas } from '../hooks/useParcelas';
import { empresaDemonstracao, hectares, p01, quintaDaVeiga } from '../constants/demonstracao';
import { normalizarPesquisa } from '../validators/normalizarPesquisa';

const filtros = ['Todas', 'Cultivadas', 'Livres'] as const;

export function ParcelasScreen({ eliminada = false, eliminadaId, campoId = quintaDaVeiga.id }: { eliminada?: boolean; eliminadaId?: string; campoId?: string }) {
  const navegacao = useNavegacao();
  const [p01Oculta, setP01Oculta] = useState(eliminada);
  const [aviso, setAviso] = useState(Boolean(eliminadaId || eliminada));
  const { campos } = useCampos();
  const { parcelasLocais, restaurarParcela } = useParcelas();
  const campo = campos.find(item => item.id === campoId) ?? quintaDaVeiga;
  const [busca, setBusca] = useState('');
  const [mostrarFiltros, setMostrarFiltros] = useState(false);
  const [filtro, setFiltro] = useState<(typeof filtros)[number]>('Todas');

  useEffect(() => {
    if (!aviso) return;
    const timer = setTimeout(() => setAviso(false), 4000);
    return () => clearTimeout(timer);
  }, [aviso]);

  const termo = normalizarPesquisa(busca);
  const visiveis = parcelasLocais.filter(parcela => (
    parcela.campoId === campoId && !parcela.eliminada &&
    (!p01Oculta || parcela.id !== p01.id)
    && (filtro === 'Todas' || Boolean(parcela.plantacaoId) === (filtro === 'Cultivadas'))
    && normalizarPesquisa(`${parcela.id} ${parcela.nome}`).includes(termo)
  ));

  function anular() {
    if (eliminadaId) restaurarParcela(eliminadaId);
    setP01Oculta(false);
    setAviso(false);
  }

  return (
    <CamposScreen title="Parcelas" subtitle={`${campo.nome} · ${hectares(campo.area)} · ${empresaDemonstracao}`} detalhe>
      <PesquisaParcela label="Pesquisar parcela ou cultivo" valor={busca} alterar={setBusca} filtrosVisiveis={mostrarFiltros} alternarFiltros={() => setMostrarFiltros(atual => !atual)} />
      {aviso && (
        <View style={styles.toast} accessibilityLiveRegion="polite">
          <ParcelaIcon name="eliminada" />
          <AppText variant="action" color={colors.surface} style={styles.grow}>Parcela {eliminadaId ?? p01.id} eliminada</AppText>
          <Pressable accessibilityRole="button" onPress={anular} style={styles.undo}>
            <AppText variant="action" color={colors.surface}>Anular</AppText>
          </Pressable>
        </View>
      )}
      {mostrarFiltros && <Filtros opcoes={filtros} selecionado={filtro} selecionar={setFiltro} />}
      {visiveis.map(parcela => (
        <Pressable key={parcela.id} accessibilityRole="button" onPress={() => navegacao.abrir({ nome: 'parcela', campoId, parcelaId: parcela.id })}>
        <Card style={[styles.card, !parcela.plantacaoId && styles.livre]}>
          <View style={styles.row}>
            <ParcelaIcon name={parcela.plantacaoId ? 'cultivada' : 'livre'} />
            <AppText variant="subtitle" style={styles.grow}>{parcela.id} · {parcela.nome}</AppText>
          </View>
          <View style={styles.row}>
            <AppText variant="caption" color={colors.secondary} style={styles.grow}>{hectares(parcela.area)} · {parcela.fase}</AppText>
            <StatusBadge label={parcela.status} tone={parcela.id === 'P03' ? 'warning' : parcela.plantacaoId ? 'success' : 'neutral'} />
          </View>
        </Card>
        </Pressable>
      ))}
      {!visiveis.length && <AppText color={colors.secondary}>Nenhuma parcela corresponde à pesquisa.</AppText>}
      <Button label="Nova parcela" onPress={() => navegacao.abrir({ nome: 'editarParcela', campoId, criar: true })} icon={<ParcelaIcon name="adicionar" />} />
      <Notice tone="success" textVariant="caption" icon={<ParcelaIcon name="info" />}>Cada parcela tem um código QR e apenas uma plantação ativa.</Notice>
    </CamposScreen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  grow: { flex: 1, minWidth: 0 },
  card: { padding: space.lg, gap: space.md, borderRadius: 20 },
  livre: { borderStyle: 'dashed', borderWidth: 1.5, borderColor: colors.divider },
  toast: { position: 'absolute', top: space.md, left: space.screen, right: space.screen, zIndex: 1, elevation: 5, flexDirection: 'row', alignItems: 'center', gap: space.sm, paddingLeft: space.lg, paddingRight: space.sm, minHeight: control.touch, borderRadius: radius.button, backgroundColor: colors.text, boxShadow: '0 4px 10px rgba(0,0,0,0.2)' },
  undo: { paddingHorizontal: space.sm, minHeight: control.touch, justifyContent: 'center' },
});
