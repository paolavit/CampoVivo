import { useNavegacao } from '../../navegacao/NavegacaoContext';
import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StatusBar, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppText } from '../../components/AppText';
import { colors, space } from '../../theme';
import { Icon } from './Icon';

export function AcessoScreen({ title, subtitle, back = false, children, footer, light = false }: {
  title?: string;
  subtitle?: string;
  back?: boolean;
  children: ReactNode;
  footer?: ReactNode;
  light?: boolean;
}) {
  const { voltar } = useNavegacao();
  return <SafeAreaView style={styles.safe} edges={['left', 'right', 'bottom']}>
    <StatusBar barStyle={light ? 'dark-content' : 'light-content'} backgroundColor={light ? colors.background : colors.primaryDark} />
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView style={styles.flex} contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        {title ? <SafeAreaView edges={['top']} style={styles.header}>
          {back && <Pressable accessibilityRole="button" accessibilityLabel="Voltar" onPress={voltar} style={styles.back}><Icon name="back" /></Pressable>}
          <AppText variant="title" color={colors.surface}>{title}</AppText>
          <AppText variant="caption" color="#D9E9DA">{subtitle}</AppText>
        </SafeAreaView> : light ? <SafeAreaView edges={['top']} /> : null}
        <View style={styles.content}>{children}</View>
        {footer && <View style={styles.footer}>{footer}</View>}
      </ScrollView>
    </KeyboardAvoidingView>
  </SafeAreaView>;
}
const styles = StyleSheet.create({
  flex: { flex: 1 },
  safe: { flex: 1, backgroundColor: colors.background },
  scroll: { flexGrow: 1 },
  content: { flexGrow: 1, padding: space.screen, gap: space.lg },
  header: { backgroundColor: colors.primaryDark, borderBottomLeftRadius: 26, borderBottomRightRadius: 26, paddingHorizontal: 20, paddingTop: Platform.OS === 'web' ? 32 : 0, paddingBottom: 24, gap: 6 },
  back: { width: 44, height: 44, justifyContent: 'center' },
  footer: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 8, gap: 12 }
});
