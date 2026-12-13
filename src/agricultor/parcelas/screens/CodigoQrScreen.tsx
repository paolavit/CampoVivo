import { useNavegacao } from '../../../navegacao/NavegacaoContext';
import { Pressable, ScrollView, StatusBar, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppText } from '../../../components/AppText';
import { Button } from '../../../components/Button';
import { Card } from '../../../components/Card';
import { Notice } from '../../../components/Notice';
import { StatusBadge } from '../../../components/StatusBadge';
import { colors, control, space } from '../../../theme';
import { ParcelaIcon } from '../components/ParcelaIcon';
import { QrIlustrativo } from '../components/QrIlustrativo';
import { useCampos } from '../../campos/hooks/useCampos';
import { useParcelas } from '../hooks/useParcelas';
import { empresaDemonstracao, hectares, p01, quintaDaVeiga } from '../constants/demonstracao';


type Propriedades = { campoId?: string; parcelaId?: string };

export function CodigoQrScreen({ campoId = quintaDaVeiga.id, parcelaId = p01.id }: Propriedades) {
  const { voltar } = useNavegacao();
  const campo = useCampos().campos.find(item => item.id === campoId) ?? quintaDaVeiga;
  const parcela = useParcelas().parcelasLocais.find(item => item.id === parcelaId) ?? p01;

  return (
    <View style={styles.screen} accessibilityViewIsModal>
      <StatusBar barStyle="light-content" backgroundColor={colors.primaryDark} />
      <SafeAreaView edges={['top', 'left', 'right']} style={styles.header}>
        <View style={styles.headerActions}>
          <Pressable accessibilityRole="button" accessibilityLabel="Fechar código QR" onPress={voltar} style={styles.close}><ParcelaIcon name="fecharQr" /></Pressable>
          <View style={styles.handle} />
        </View>
        <AppText variant="title" color={colors.surface} accessibilityRole="header">Código QR</AppText>
        <AppText variant="caption" color={colors.primaryTint}>{parcelaId} · {campo.nome} · {empresaDemonstracao}</AppText>
      </SafeAreaView>
      <SafeAreaView edges={['bottom', 'left', 'right']} style={styles.screen}>
        <ScrollView contentContainerStyle={styles.content}>
          <Card style={styles.qrCard}>
            <View style={styles.center}><StatusBadge label={`${parcelaId} · ${parcela.nome}`} tone="success" /></View>
            <View style={styles.center}><QrIlustrativo tamanho={224} /></View>
            <AppText variant="subtitle">{campo.nome}</AppText>
            <AppText color={colors.secondary}>{campo.localidade} · Parcela {parcelaId} · {hectares(parcela.area)}</AppText>
            <View style={styles.center}><StatusBadge label="QR de demonstração" /></View>
          </Card>
          <Notice tone="success" textVariant="caption" icon={<ParcelaIcon name="info" />}>Coloque o código à entrada da parcela. O operador pode lê-lo para consultar as suas tarefas e a plantação.</Notice>
          <Button label="Descarregar código" icon={<ParcelaIcon name="descarregar" />} />
          <View style={styles.row}>
            <View style={styles.flex}><Button label="Partilhar" variant="outline" icon={<ParcelaIcon name="partilhar" />} /></View>
            <View style={styles.flex}><Button label="Imprimir" variant="outline" icon={<ParcelaIcon name="imprimir" />} /></View>
          </View>
          <AppText variant="caption" color={colors.secondary}>Exemplo visual, não é um código de acesso válido. Na aplicação, o QR identifica a parcela criada.</AppText>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

export function ParcelaCriadaScreen({ campoId = quintaDaVeiga.id, parcelaId = p01.id }: Propriedades) {
  const { abrir, mostrarParcelas } = useNavegacao();
  const campo = useCampos().campos.find(item => item.id === campoId) ?? quintaDaVeiga;
  const parcela = useParcelas().parcelasLocais.find(item => item.id === parcelaId) ?? p01;
  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.background} />
      <ScrollView contentContainerStyle={[styles.content, styles.confirmacao]}>
        <View style={styles.successIcon}><View style={styles.successInner}><ParcelaIcon name="qrCriado" /></View></View>
        <AppText variant="title" accessibilityRole="header" style={styles.textCenter}>Parcela criada</AppText>
        <AppText color={colors.secondary} style={styles.textCenter}>{parcelaId} · {parcela.nome} foi adicionada a {campo.nome}.</AppText>
        <Card style={[styles.qrCard, styles.qrSmall]}>
          <QrIlustrativo tamanho={139} />
          <AppText variant="caption" color={colors.secondary} style={styles.textCenter}>Código {parcelaId} · QR de demonstração</AppText>
        </Card>
        <Card style={styles.qrCard}>
          {[
            ['Campo', campo.nome], ['Área', hectares(parcela.area)], ['Estado', 'Livre · sem plantação'],
          ].map(([rotulo, valor]) => (
            <View key={rotulo} style={styles.infoRow}><AppText variant="caption" color={colors.secondary}>{rotulo}</AppText><AppText variant="action">{valor}</AppText></View>
          ))}
        </Card>
        <View style={styles.actions}>
          <Button label="Ver e imprimir QR" onPress={() => abrir({ nome: 'codigoQr', campoId, parcelaId })} icon={<ParcelaIcon name="imprimirCriado" />} />
          <Button label="Voltar às parcelas" onPress={() => mostrarParcelas(campoId)} variant="outline" />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  header: { backgroundColor: colors.primaryDark, borderBottomLeftRadius: 26, borderBottomRightRadius: 26, paddingHorizontal: space.screen, paddingTop: space.md, paddingBottom: space.xl, gap: space.xs },
  headerActions: { height: control.touch, justifyContent: 'center' },
  close: { position: 'absolute', left: -space.sm, top: 0, width: control.touch, height: control.touch, padding: space.md },
  handle: { alignSelf: 'center', width: 40, height: 5, borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.5)' },
  content: { padding: space.screen, gap: space.lg },
  qrCard: { padding: space.lg, gap: space.lg, borderRadius: 20 },
  center: { alignSelf: 'center', alignItems: 'center', gap: space.lg },
  row: { flexDirection: 'row', gap: space.md },
  flex: { flex: 1 },
  confirmacao: { flexGrow: 1, paddingTop: 60 },
  successIcon: { width: 112, height: 112, borderRadius: 56, alignSelf: 'center', justifyContent: 'center', alignItems: 'center', backgroundColor: colors.primaryTint, marginBottom: space.sm },
  successInner: { width: 76, height: 76, borderRadius: 38, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.primaryMain },
  textCenter: { textAlign: 'center' },
  qrSmall: { alignItems: 'center', alignSelf: 'center', gap: space.sm },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', flexWrap: 'wrap', gap: space.xs },
  actions: { flexGrow: 1, justifyContent: 'flex-end', gap: space.md, paddingTop: space.xl },
});
