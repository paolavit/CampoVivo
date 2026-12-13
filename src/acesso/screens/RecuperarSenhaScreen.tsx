import { useNavegacao } from '../../navegacao/NavegacaoContext';
import { useState } from 'react';
import { AppText } from '../../components/AppText';
import { Button } from '../../components/Button';
import { TextField } from '../../components/TextField';
import { colors } from '../../theme';
import { AcessoNotice } from '../components/AcessoNotice';
import { AcessoScreen } from '../components/AcessoScreen';
import { Icon } from '../components/Icon';
import { demoEmail } from '../constants/demonstracao';
import { useAcesso } from '../hooks/useAcesso';
import { validarRecuperacao } from '../validators/validarRecuperacao';

export function RecuperarSenhaScreen() {
  const navegacao = useNavegacao();
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string>();
  const { registrarDTO } = useAcesso();
  function submit() {
    const errors = validarRecuperacao({ email });
    setError(errors.email);
    if (errors.email)
      return;
    registrarDTO('recuperacao', { email: email.trim() });
    navegacao.substituir({ nome: 'emailEnviado' });
  }
  return <AcessoScreen title="Recuperar acesso" subtitle="Enviamos uma ligação para o seu email" back footer={<><Button label="Enviar ligação" icon={<Icon name="send" />} onPress={submit} /><Button label="Voltar a iniciar sessão" variant="outline" onPress={navegacao.voltar} /></>}>
    <AppText color={colors.secondary}>Indique o email da sua conta. Vai receber uma ligação para definir uma nova palavra-passe, válida durante 30 minutos.</AppText>
    <TextField label="Email" placeholder={demoEmail} value={email} onChangeText={setEmail} error={error} autoCapitalize="none" autoCorrect={false} keyboardType="email-address" trailing={<Icon name="mail" />} />
    <AcessoNotice>Operadores: a palavra-passe é gerida pelo agricultor da sua empresa. Contacte-o para a redefinir.</AcessoNotice>
  </AcessoScreen>;
}
