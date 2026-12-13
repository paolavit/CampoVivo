import { useNavegacao } from '../../navegacao/NavegacaoContext';
import { StyleSheet, View } from 'react-native';
import { AppText } from '../../components/AppText';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { colors } from '../../theme';
import { AcessoNotice } from '../components/AcessoNotice';
import { AcessoScreen } from '../components/AcessoScreen';
import { Icon } from '../components/Icon';
import { SuccessHeading } from '../components/SuccessHeading';
import { useAcesso } from '../hooks/useAcesso';
import { demoEmail } from '../constants/demonstracao';

export function ContaCriadaScreen() {
  const navegacao = useNavegacao();
  const { ultimosDTOs } = useAcesso();
  const empresa = ultimosDTOs.empresa;
  const pessoa = ultimosDTOs.dadosPessoais;
  return <AcessoScreen light footer={<Button label="Começar a usar" icon={<Icon name="arrow" />} onPress={() => navegacao.iniciarAgricultor(true)} />}>
    <View style={s.successArea}><SuccessHeading icon="party" title="Conta criada com sucesso" description={empresa ? `${empresa.nomeEmpresa} · Dados registados no protótipo.` : "A conta está pronta para começar."} />
      <Card><AppText variant="action">Resumo do registo</AppText>{[['Empresa', empresa?.nomeEmpresa ?? 'Veiga Verde, Lda.'], ['NIF', empresa?.nif ?? '509 123 456'], ['Perfil', 'Agricultor'], ['Email', pessoa?.email ?? demoEmail]].map(([label, value]) => <View key={label} style={s.summaryRow}><AppText variant="caption" color={colors.secondary}>{label}</AppText><AppText variant="action" style={s.summaryValue}>{value}</AppText></View>)}</Card>
      <AcessoNotice tone="success">Próximo passo: adicione o primeiro campo de cultivo e registe os seus operadores.</AcessoNotice></View>
  </AcessoScreen>;
}
const s = StyleSheet.create({
  successArea: { flex: 1, justifyContent: 'center', gap: 20, paddingVertical: 32 },
  summaryRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  summaryValue: { flexShrink: 1, textAlign: 'right' }
});
