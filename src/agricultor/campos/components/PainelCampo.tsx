import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppText } from '../../../components/AppText';
import { colors, control, space } from '../../../theme';
import { CampoIcon } from './CampoIcon';

export function PainelCampo({ title, children, fechar }: { title: string; children: ReactNode; fechar: () => void }) {
  return (
    <Modal transparent animationType="none" onRequestClose={fechar} statusBarTranslucent>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.overlay}>
        <Pressable accessibilityLabel="Cancelar painel" accessibilityRole="button" onPress={fechar} style={StyleSheet.absoluteFill} />
        <SafeAreaView edges={['left', 'right', 'bottom']} style={styles.sheet} accessibilityViewIsModal>
          <View style={styles.handle} />
          <View style={styles.heading}>
            <AppText variant="subtitle" accessibilityRole="header" style={styles.title}>{title}</AppText>
            <Pressable accessibilityRole="button" accessibilityLabel="Fechar painel" onPress={fechar} style={styles.close}><CampoIcon name="fechar" /></Pressable>
          </View>
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>{children}</ScrollView>
        </SafeAreaView>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(10, 27, 16, 0.56)' },
  sheet: { maxHeight: '90%', backgroundColor: colors.surface, borderTopLeftRadius: 26, borderTopRightRadius: 26 },
  handle: { width: 40, height: 5, borderRadius: 999, backgroundColor: colors.divider, alignSelf: 'center', marginTop: space.sm },
  heading: { flexDirection: 'row', alignItems: 'center', paddingLeft: space.screen, paddingRight: space.sm },
  title: { flex: 1 },
  close: { width: control.touch, height: control.touch, alignItems: 'center', justifyContent: 'center' },
  content: { paddingHorizontal: space.screen, paddingBottom: space.xl, gap: space.md },
});
