import { useNavegacao, type Aba } from '../../navegacao/NavegacaoContext';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '../../components/AppText';
import { colors, space } from '../../theme';
import { Icon } from './Icon';
import type { IconName } from '../assets/icons';

export type AbaAgricultor = 'Campos' | 'Mapa' | 'Tarefas' | 'Alertas' | 'Perfil';
const abas: readonly { label: AbaAgricultor; icon: IconName }[] = [
  { label: 'Campos', icon: 'sprout' }, { label: 'Mapa', icon: 'map' },
  { label: 'Tarefas', icon: 'tasks' }, { label: 'Alertas', icon: 'bell' }, { label: 'Perfil', icon: 'person' },
];
export function BarraNavegacao<T extends string>({ abas, ativa, onSelecionar }: { abas: readonly { label: T; icon: IconName }[]; ativa: T; onSelecionar?: (aba: T) => void }) {
  return <View style={styles.bar}>{abas.map(aba => <Pressable key={aba.label} accessibilityRole="tab" accessibilityState={{ selected: ativa === aba.label }} onPress={() => onSelecionar?.(aba.label)} style={styles.tab}>
    <View style={[styles.icon, ativa === aba.label && styles.active]}><Icon name={aba.icon} color={ativa === aba.label ? colors.primaryDark : colors.secondary} /></View>
    <AppText variant="caption" color={ativa === aba.label ? colors.primaryDark : colors.secondary}>{aba.label}</AppText>
  </Pressable>)}</View>;
}
export function NavegacaoInferior({ ativa }: { ativa: AbaAgricultor }) {
  const { abrirAba } = useNavegacao();
  return <BarraNavegacao abas={abas} ativa={ativa} onSelecionar={aba => abrirAba(aba.toLowerCase() as Aba)} />;
}
const styles = StyleSheet.create({
  bar: { flexDirection: 'row', paddingTop: space.sm, paddingBottom: space.sm, paddingHorizontal: 8, backgroundColor: colors.surface, borderTopWidth: 1, borderTopColor: colors.divider },
  tab: { flex: 1, minHeight: 52, alignItems: 'center', justifyContent: 'center', gap: 4 },
  icon: { borderRadius: 20, paddingHorizontal: 14, paddingVertical: 4 }, active: { backgroundColor: colors.primaryTint },
});
