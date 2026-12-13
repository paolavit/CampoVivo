import { useNavegacao, type Aba } from '../../../navegacao/NavegacaoContext';
import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StatusBar, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppText } from '../../../components/AppText';
import { colors, control, space } from '../../../theme';
import { CampoIcon, type CampoIconName } from './CampoIcon';

const abas = [
  { texto: 'Campos', icon: 'campos', ativo: 'camposAtivo' },
  { texto: 'Mapa', icon: 'mapa', ativo: 'mapaAtivo' },
  { texto: 'Tarefas', icon: 'tarefas', ativo: 'tarefas' },
  { texto: 'Alertas', icon: 'alertas', ativo: 'alertas' },
  { texto: 'Perfil', icon: 'perfil', ativo: 'perfil' },
] as const satisfies ReadonlyArray<{ texto: string; icon: CampoIconName; ativo: CampoIconName }>;

type Props = {
  title: string;
  subtitle: string;
  children: ReactNode;
  detalhe?: boolean;
  onVoltar?: () => void;
  onOpcoes?: () => void;
  aba?: 'Campos' | 'Mapa';
};

export function CamposScreen({ title, subtitle, children, detalhe, aba, onVoltar, onOpcoes }: Props) {
  const { voltar, abrirAba } = useNavegacao();
  return (
    <View style={styles.screen}>
      <StatusBar barStyle="light-content" backgroundColor={colors.primaryDark} />
      <SafeAreaView edges={['top', 'left', 'right']} style={styles.header}>
        {detalhe && (
          <View style={styles.headerActions}>
            <Pressable accessibilityLabel="Voltar" accessibilityRole="button" onPress={onVoltar ?? voltar} style={styles.target}><CampoIcon name="voltar" /></Pressable>
            <Pressable accessibilityLabel="Mais opções" accessibilityRole="button" disabled={!onOpcoes} onPress={onOpcoes} style={styles.target}><CampoIcon name="opcoes" /></Pressable>
          </View>
        )}
        <AppText variant="title" color={colors.surface} accessibilityRole="header">{title}</AppText>
        <AppText variant="caption" color={colors.primaryTint}>{subtitle}</AppText>
      </SafeAreaView>
      <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <SafeAreaView edges={['left', 'right', ...(aba ? [] : ['bottom'] as const)]} style={styles.screen}>
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
            {children}
          </ScrollView>
        </SafeAreaView>
        {aba && (
          <SafeAreaView edges={['bottom', 'left', 'right']} style={styles.tabs}>
            {abas.map(({ texto, icon, ativo }) => {
              const selecionada = aba === texto;
              return (
                <Pressable key={texto} accessibilityRole="tab" accessibilityLabel={texto} accessibilityState={{ selected: selecionada }} onPress={() => abrirAba(texto.toLowerCase() as Aba)} style={styles.tab}>
                  <View style={[styles.tabIcon, selecionada && styles.tabIconActive]}><CampoIcon name={selecionada ? ativo : icon} /></View>
                  <AppText variant="caption" color={selecionada ? colors.primaryDark : colors.secondary}>{texto}</AppText>
                </Pressable>
              );
            })}
          </SafeAreaView>
        )}
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  header: { backgroundColor: colors.primaryDark, borderBottomLeftRadius: 26, borderBottomRightRadius: 26, paddingHorizontal: space.screen, paddingTop: space.md, paddingBottom: space.xl, gap: space.xs },
  headerActions: { flexDirection: 'row', justifyContent: 'space-between', marginHorizontal: -space.sm },
  target: { width: control.touch, height: control.touch, alignItems: 'center', justifyContent: 'center' },
  content: { flexGrow: 1, padding: space.screen, gap: space.lg },
  tabs: { flexDirection: 'row', borderTopWidth: 1, borderColor: colors.divider, backgroundColor: colors.surface },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center', minHeight: 62, gap: space.xs },
  tabIcon: { width: '80%', maxWidth: 60, height: 30, borderRadius: 999, alignItems: 'center', justifyContent: 'center' },
  tabIconActive: { backgroundColor: colors.primaryTint },
});
