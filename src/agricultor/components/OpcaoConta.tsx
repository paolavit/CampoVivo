import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '../../components/AppText';
import { colors } from '../../theme';
import type { IconName } from '../assets/icons';
import { Icon } from './Icon';

export function OpcaoConta({ title, subtitle, icon, onPress }: { title: string; subtitle?: string; icon: IconName; onPress?: () => void }) {
  return <Pressable accessibilityRole="button" onPress={onPress} style={styles.row}>
    <View style={styles.text}><AppText variant="action">{title}</AppText>{!!subtitle && <AppText variant="caption" color={colors.secondary}>{subtitle}</AppText>}</View><Icon name={icon} />
  </Pressable>;
}
const styles = StyleSheet.create({ row: { minHeight: 64, flexDirection: 'row', alignItems: 'center', gap: 16 }, text: { flex: 1, gap: 4 } });
