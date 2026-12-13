import { useNavegacao } from '../../navegacao/NavegacaoContext';
import { StyleSheet, View } from 'react-native';
import { Button } from '../../components/Button';
import { AcessoNotice } from '../components/AcessoNotice';
import { AcessoScreen } from '../components/AcessoScreen';
import { Icon } from '../components/Icon';
import { SuccessHeading } from '../components/SuccessHeading';
import { demoEmail } from '../constants/demonstracao';
import { useAcesso } from '../hooks/useAcesso';
import { useReenvioCountdown } from '../hooks/useReenvioCountdown';

export function EmailEnviadoScreen() {
  const navegacao = useNavegacao();
  const { segundos, reiniciar } = useReenvioCountdown();
  const { registrarDTO, ultimosDTOs } = useAcesso();
  const email = ultimosDTOs.recuperacao?.email ?? demoEmail;
  function resend() {
    if (segundos > 0)
      return;
    registrarDTO('recuperacao', { email });
    reiniciar();
  }
  return <AcessoScreen light footer={<><Button label="Voltar a iniciar sessão" icon={<Icon name="arrow" />} onPress={navegacao.voltar} /><Button label={segundos ? `Reenviar email (${Math.floor(segundos / 60)}:${String(segundos % 60).padStart(2, '0')})` : 'Reenviar email'} variant="outline" disabled={segundos > 0} onPress={resend} /></>}>
    <View style={s.successArea}><SuccessHeading icon="emailSuccess" title="Verifique o seu email" description={`Pedido de recuperação registado para ${email}.`} />
      <AcessoNotice>Não recebeu? Verifique a pasta de spam ou peça um novo envio daqui a 60 segundos.</AcessoNotice></View>
  </AcessoScreen>;
}
const s = StyleSheet.create({
  successArea: { flex: 1, justifyContent: 'center', gap: 20, paddingVertical: 32 }
});
