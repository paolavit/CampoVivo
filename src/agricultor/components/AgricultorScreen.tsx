import { useNavegacao } from '../../navegacao/NavegacaoContext';
import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StatusBar, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppText } from '../../components/AppText';
import { colors, space } from '../../theme';
import { Icon } from './Icon';
import { NavegacaoInferior, type AbaAgricultor } from './NavegacaoInferior';

export function AgricultorScreen({ title, subtitle, modal = false, back = false, aba, navegacao, acaoCabecalho, children }: {
  title?: string; subtitle?: string; modal?: boolean; back?: boolean;
  aba?: AbaAgricultor; navegacao?: ReactNode; acaoCabecalho?: ReactNode; children: ReactNode;
}) {
  const { voltar } = useNavegacao();
  return <SafeAreaView edges={['left', 'right', 'bottom']} style={styles.safe}>
    <StatusBar barStyle={title ? 'light-content' : 'dark-content'} backgroundColor={title ? colors.primaryDark : colors.background} />
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView style={styles.flex} contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        {title ? <SafeAreaView edges={['top']} style={styles.header}>
          {(modal || back) && <View style={styles.headerControls}>
            <Pressable accessibilityRole="button" accessibilityLabel={modal ? 'Fechar' : 'Voltar'} onPress={voltar} style={styles.iconButton}>
              <Icon name={modal ? 'close' : 'back'} color={colors.surface} />
            </Pressable>
            {modal && <View style={styles.handle} />}
            {acaoCabecalho && <View style={styles.acao}>{acaoCabecalho}</View>}
          </View>}
          <AppText variant="title" color={colors.surface}>{title}</AppText>
          {subtitle && <AppText variant="caption" color="#D9E9DA">{subtitle}</AppText>}
        </SafeAreaView> : <SafeAreaView edges={['top']} />}
        <View style={styles.content}>{children}</View>
      </ScrollView>
      {navegacao ?? (aba && <NavegacaoInferior ativa={aba} />)}
    </KeyboardAvoidingView>
  </SafeAreaView>;
}
const styles = StyleSheet.create({
  safe: { flex: 1, width: '100%', maxWidth: 480, alignSelf: 'center', backgroundColor: colors.background },
  flex: { flex: 1 }, scroll: { flexGrow: 1 },
  content: { flexGrow: 1, padding: space.screen, gap: space.lg },
  header: { backgroundColor: colors.primaryDark, borderBottomLeftRadius: 26, borderBottomRightRadius: 26, paddingHorizontal: space.screen, paddingTop: Platform.OS === 'web' ? 24 : 0, paddingBottom: 24, gap: 6 },
  headerControls: { flexDirection: 'row', alignItems: 'center', position: 'relative' },
  iconButton: { width: 44, height: 44, justifyContent: 'center' },
  acao: { marginLeft: 'auto', width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  handle: { position: 'absolute', left: '43%', width: 44, height: 4, borderRadius: 4, backgroundColor: '#9DBDA3' },
});
