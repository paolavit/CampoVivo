import { useNavegacao } from '../../../navegacao/NavegacaoContext';
import { useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { AppText } from '../../../components/AppText';
import { Button } from '../../../components/Button';
import { Card } from '../../../components/Card';
import { Notice } from '../../../components/Notice';
import { StatusBadge } from '../../../components/StatusBadge';
import { colors, radius, space } from '../../../theme';
import { CamposScreen } from '../../campos/components/CamposScreen';
import { PainelCampo } from '../../campos/components/PainelCampo';
import { AbasParcela } from '../components/ControlesParcela';
import { LinkParcela, MedicaoParcela } from '../components/CartoesParcela';
import { ParcelaIcon } from '../components/ParcelaIcon';
import { empresaDemonstracao, hectares, p01, p04, quintaDaVeiga } from '../constants/demonstracao';
import { useParcelas } from '../hooks/useParcelas';
import { useCampos } from '../../campos/hooks/useCampos';
import type { ParcelaLocal } from '../context/ParcelasContext';

const fotografia = require('../../../assets/parcelas/fotografia.png');

export function DetalheParcelaScreen({ previa = 'cultivada', campoId = quintaDaVeiga.id, parcelaId = previa === 'livre' ? p04.id : p01.id }: { previa?: 'cultivada' | 'livre' | 'eliminar'; campoId?: string; parcelaId?: string }) {
  const navegacao = useNavegacao();
  const [confirmacao, setConfirmacao] = useState(previa === 'eliminar');
  const { parcelasLocais, eliminarParcela } = useParcelas();
  const { campos } = useCampos();
  const campo = campos.find(item => item.id === campoId) ?? quintaDaVeiga;
  const parcela = parcelasLocais.find(item => item.id === parcelaId) ?? { ...(previa === 'livre' ? p04 : p01), campoId };
  const livre = !parcela.plantacaoId;
  const rota = { campoId, parcelaId };
  const abrirQr = () => navegacao.abrir({ nome: 'codigoQr', ...rota });
  const abrirEdicao = () => navegacao.abrir({ nome: 'editarParcela', ...rota });
  const contexto = livre ? 'Em pousio' : empresaDemonstracao;
  const fechar = () => setConfirmacao(false);

  return (
    <>
      <CamposScreen title={`${parcela.id} · ${parcela.nome}`} subtitle={`${campo.nome} · ${hectares(parcela.area)} · ${contexto}`} detalhe onOpcoes={() => setConfirmacao(true)}>
        <AbasParcela selecionada="Visão geral" {...rota} />
        {livre && <AppText variant="caption" accessibilityRole="button" color={colors.primaryMain} onPress={abrirEdicao}>Editar parcela</AppText>}
        {livre
          ? <ParcelaLivre parcela={parcela} abrirQr={abrirQr} />
          : <ParcelaCultivada parcela={parcela} abrirQr={abrirQr} abrirEdicao={abrirEdicao} eliminar={() => setConfirmacao(true)} />}
      </CamposScreen>
      {confirmacao && (
        <PainelCampo title="Eliminar parcela?" fechar={fechar}>
          <AppText>Vai eliminar {parcela.id} · {parcela.nome} de {campo.nome}. O código QR afixado no campo deixa de funcionar.</AppText>
          {!livre && <Notice tone="danger" textVariant="caption" icon={<ParcelaIcon name="avisoEliminar" />}>A plantação ativa será removida da parcela.</Notice>}
          <Button label="Eliminar parcela" variant="danger" icon={<ParcelaIcon name="eliminar" />} onPress={() => { eliminarParcela(parcelaId); fechar(); navegacao.mostrarParcelas(campoId, parcelaId); }} />
          <Button label="Cancelar" variant="outline" onPress={fechar} />
        </PainelCampo>
      )}
    </>
  );
}

function ParcelaCultivada({ parcela, abrirQr, abrirEdicao, eliminar }: {
  parcela: ParcelaLocal; abrirQr: () => void; abrirEdicao: () => void; eliminar: () => void;
}) {
  const { substituir, abrir, abrirAba } = useNavegacao();
  const rota = { campoId: parcela.campoId, parcelaId: parcela.id };
  return (
    <>
      <View style={styles.photo}>
        <Image source={fotografia} style={styles.photoImage} resizeMode="cover" />
      </View>
      <Card style={styles.card}>
        <AppText variant="subtitle" accessibilityRole="button" onPress={() => abrir({ nome: 'editarPlantacao', ...rota })}>Plantação atual</AppText>
        <View style={styles.between}><AppText variant="action">{parcela.nome}</AppText><StatusBadge label="Saudável" tone="success" /></View>
        <AppText variant="action">{parcela.fase}</AppText>
        <View style={styles.row}>
          <View style={styles.grow}><AppText>Plantada em</AppText><AppText>12 ago. 2026</AppText></View>
          <View style={styles.grow}><AppText>Colheita prevista</AppText><AppText>20 nov. 2026</AppText></View>
        </View>
        <View style={styles.between}><AppText variant="caption" color={colors.secondary}>Evolução do crescimento</AppText><AppText variant="action" color={colors.primaryMain}>65%</AppText></View>
        <View accessibilityRole="progressbar" accessibilityLabel="Evolução do crescimento" accessibilityValue={{ now: 65, min: 0, max: 100 }} style={styles.track}><View style={styles.progress} /></View>
      </Card>
      <View style={styles.row}>
        <MedicaoParcela icon="humidade" valor="42%" legenda="Humidade" />
        <MedicaoParcela icon="temperatura" valor="18 °C" legenda="Temperatura" />
        <MedicaoParcela icon="ph" valor="6,4" legenda="pH do solo" />
      </View>
      <AppText variant="caption" color={colors.secondary}>Última leitura 09:30 · Dados simulados</AppText>
      <Card style={styles.card}>
        <LinkParcela titulo="Estatísticas" descricao="Sensores e evolução do crescimento" icon="estatisticas" onPress={() => substituir({ nome: 'estatisticas', ...rota })} />
        <View style={styles.divider} />
        <LinkParcela titulo="Tarefas da parcela" descricao="Regar · João Martins · Hoje, 16:00" icon="seta" onPress={() => abrirAba('tarefas')} />
        <View style={styles.divider} />
        <LinkParcela titulo="Código QR" descricao="Descarregar, partilhar ou imprimir" icon="tarefas" onPress={abrirQr} />
      </Card>
      <Button label="Ver código QR da parcela" onPress={abrirQr} variant="soft" icon={<ParcelaIcon name="qr" />} />
      <Button label="Editar parcela" onPress={abrirEdicao} variant="outline" icon={<ParcelaIcon name="menu" />} />
      <View style={styles.between}>
        <AppText variant="caption" color={colors.secondary}>Menu da parcela</AppText>
        <AppText variant="caption" color={colors.dangerText} accessibilityRole="button" onPress={eliminar}>Eliminar parcela · ⋯</AppText>
      </View>
    </>
  );
}

function ParcelaLivre({ parcela, abrirQr }: { parcela: ParcelaLocal; abrirQr: () => void }) {
  const { abrir, substituir, abrirAba } = useNavegacao();
  const rota = { campoId: parcela.campoId, parcelaId: parcela.id };
  return (
    <>
      <Card style={styles.emptyCard}>
        <View style={styles.emptyIcon}><ParcelaIcon name="vazia" /></View>
        <AppText variant="subtitle" style={styles.center}>Sem plantação ativa</AppText>
        <AppText color={colors.secondary} style={styles.center}>Crie uma plantação para começar a acompanhar o crescimento, os sensores e as tarefas desta parcela.</AppText>
        <Button label="Criar plantação" onPress={() => abrir({ nome: 'editarPlantacao', ...rota, criar: true })} icon={<ParcelaIcon name="criarPlantacao" />} />
      </Card>
      <Notice tone="info" textVariant="caption" icon={<ParcelaIcon name="info" />}>Cada parcela só pode ter uma plantação de cada vez, com um tipo de cultivo.</Notice>
      <View style={styles.row}>
        <MedicaoParcela icon="humidadeLivre" valor="48%" legenda="Humidade do solo" />
        <MedicaoParcela icon="phLivre" valor="6,4" legenda="pH do solo" />
      </View>
      <Card style={styles.card}><AppText variant="action">Última plantação</AppText><AppText variant="caption" color={colors.secondary}>Milho · colhida a 02 set. 2026 · 8,1 t</AppText></Card>
      <Card style={styles.card}>
        <LinkParcela titulo="Código QR da parcela" descricao="Imprimir e afixar no campo" icon="qrLivre" onPress={abrirQr} />
        <View style={styles.divider} />
        <LinkParcela titulo="Histórico de plantações" descricao="3 plantações anteriores" icon="historico" onPress={() => substituir({ nome: 'historico', ...rota })} />
        <View style={styles.divider} />
        <LinkParcela titulo="Atribuir tarefa" descricao="Ex.: preparar o solo, lavrar" icon="atribuir" onPress={() => { abrirAba('tarefas'); abrir({ nome: 'criarTarefa' }); }} />
      </Card>
    </>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: space.md },
  between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.sm },
  grow: { flex: 1, gap: space.xs },
  card: { padding: space.lg, gap: space.md, borderRadius: 20 },
  photo: { width: '100%', aspectRatio: 350 / 138, borderRadius: radius.button, overflow: 'hidden' },
  photoImage: { ...StyleSheet.absoluteFillObject, width: '100%', height: '100%' },
  track: { height: 6, borderRadius: 999, backgroundColor: colors.divider },
  progress: { width: '65%', height: 6, backgroundColor: colors.primaryMain, borderRadius: 999 },
  divider: { height: 1, backgroundColor: colors.divider },
  emptyCard: { borderWidth: 1.5, borderStyle: 'dashed', borderColor: colors.divider, padding: space.lg },
  emptyIcon: { width: 72, height: 72, borderRadius: 36, backgroundColor: colors.background, alignSelf: 'center', alignItems: 'center', justifyContent: 'center', marginTop: space.sm },
  center: { textAlign: 'center' },
});
