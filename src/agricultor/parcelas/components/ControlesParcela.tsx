import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { AppText } from '../../../components/AppText';
import { colors, control, radius, space, typography } from '../../../theme';
import { useNavegacao } from '../../../navegacao/NavegacaoContext';
import { ParcelaIcon } from './ParcelaIcon';

export function PesquisaParcela({ label, valor, alterar, filtrosVisiveis, alternarFiltros }: {
  label: string;
  valor: string;
  alterar: (valor: string) => void;
  filtrosVisiveis: boolean;
  alternarFiltros: () => void;
}) {
  return (
    <View style={styles.search}>
      <ParcelaIcon name="pesquisa" />
      <TextInput accessibilityLabel={label} placeholder={label} value={valor} onChangeText={alterar} placeholderTextColor={colors.secondary} style={styles.input} />
      <Pressable accessibilityRole="button" accessibilityLabel="Mostrar filtros" accessibilityState={{ expanded: filtrosVisiveis }} onPress={alternarFiltros} style={styles.touch}>
        <ParcelaIcon name="filtro" />
      </Pressable>
    </View>
  );
}

export function Filtros<T extends string>({ opcoes, selecionado, selecionar }: {
  opcoes: readonly T[];
  selecionado: T;
  selecionar: (valor: T) => void;
}) {
  return (
    <View style={styles.row}>
      {opcoes.map(opcao => {
        const ativo = opcao === selecionado;
        return (
          <Pressable key={opcao} accessibilityRole="button" accessibilityState={{ selected: ativo }} onPress={() => selecionar(opcao)} style={[styles.pill, ativo && styles.activePill]}>
            <AppText variant="caption" color={ativo ? colors.surface : colors.secondary} style={styles.center}>{opcao}</AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const rotasAbas = { 'Visão geral': 'parcela', Sensores: 'estatisticas', Histórico: 'historico' } as const;

export function AbasParcela({ selecionada, campoId, parcelaId }: {
  selecionada: keyof typeof rotasAbas; campoId: string; parcelaId: string;
}) {
  const { substituir } = useNavegacao();
  return (
    <View style={styles.tabRow}>
      {(['Visão geral', 'Sensores', 'Histórico'] as const).map(aba => {
        const ativa = selecionada === aba;
        return (
          <Pressable key={aba} accessibilityRole="tab" accessibilityLabel={aba} accessibilityState={{ selected: ativa }} onPress={() => { if (!ativa) substituir({ nome: rotasAbas[aba], campoId, parcelaId }); }} style={[styles.tab, ativa && styles.activeTab]}>
            <AppText variant={ativa ? 'action' : 'body'} color={ativa ? colors.primaryDark : colors.secondary} style={styles.center}>{aba}</AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

export function SeletorParcela<T extends string>({ label, valor, opcoes, selecionar, erro, invalido = false }: {
  label: string;
  valor: T;
  opcoes: readonly { valor: T; label: string }[];
  selecionar: (valor: T) => void;
  erro?: string;
  invalido?: boolean;
}) {
  const [aberto, setAberto] = useState(false);
  const texto = opcoes.find(opcao => opcao.valor === valor)?.label ?? 'Selecione';

  return (
    <View style={styles.fieldGroup}>
      <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityHint={texto} accessibilityState={{ expanded: aberto }} onPress={() => setAberto(atual => !atual)} style={[styles.select, (invalido || erro) && styles.invalid]}>
        <View style={styles.selectText}>
          <AppText variant="caption" color={invalido || erro ? colors.dangerText : colors.secondary}>{label}</AppText>
          <AppText>{texto}</AppText>
        </View>
        <ParcelaIcon name="baixo" />
      </Pressable>
      {aberto && (
        <View style={styles.options}>
          {opcoes.map(opcao => (
            <Pressable key={opcao.valor} accessibilityRole="button" accessibilityState={{ selected: opcao.valor === valor }} onPress={() => { selecionar(opcao.valor); setAberto(false); }} style={[styles.option, opcao.valor === valor && styles.selectedOption]}>
              <AppText>{opcao.label}</AppText>
            </Pressable>
          ))}
        </View>
      )}
      {erro && <AppText variant="caption" color={colors.dangerText} accessibilityLiveRegion="polite">{erro}</AppText>}
    </View>
  );
}

const styles = StyleSheet.create({
  search: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingLeft: space.md, minHeight: control.button, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.divider, borderRadius: radius.input },
  touch: { width: control.touch, height: control.touch, justifyContent: 'center', alignItems: 'center' },
  input: { ...typography.body, color: colors.text, flex: 1, minWidth: 0, minHeight: control.touch },
  row: { flexDirection: 'row', gap: space.sm },
  pill: { flex: 1, minHeight: control.touch, justifyContent: 'center', paddingHorizontal: space.xs, borderRadius: 999, borderWidth: 1, borderColor: colors.divider, backgroundColor: colors.surface },
  activePill: { backgroundColor: colors.primaryDark, borderColor: colors.primaryDark },
  center: { textAlign: 'center' },
  tabRow: { flexDirection: 'row' },
  tab: { flex: 1, justifyContent: 'center', minHeight: control.touch, borderBottomWidth: 2, borderColor: colors.divider },
  activeTab: { borderColor: colors.primaryMain },
  fieldGroup: { gap: space.xs, flexShrink: 1 },
  select: { minHeight: 69, flexDirection: 'row', alignItems: 'center', gap: space.md, padding: space.md, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.divider, borderRadius: radius.input },
  invalid: { borderColor: colors.red },
  selectText: { flex: 1, gap: space.sm },
  options: { backgroundColor: colors.surface, borderRadius: radius.input, borderWidth: 1, borderColor: colors.divider, overflow: 'hidden' },
  option: { minHeight: control.touch, paddingHorizontal: space.md, justifyContent: 'center' },
  selectedOption: { backgroundColor: colors.primaryTint },
});
