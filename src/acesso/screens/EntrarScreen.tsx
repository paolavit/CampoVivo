import { useNavegacao } from '../../navegacao/NavegacaoContext';
import { useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { AppText } from '../../components/AppText';
import { Button } from '../../components/Button';
import { TextField } from '../../components/TextField';
import { colors } from '../../theme';
import { photos } from '../assets/photos';
import { AcessoNotice } from '../components/AcessoNotice';
import { AcessoScreen } from '../components/AcessoScreen';
import { Icon } from '../components/Icon';
import { LocalLink } from '../components/LocalLink';
import { PasswordField } from '../components/PasswordField';
import { demoEmail } from '../constants/demonstracao';
import type { LoginDTO } from '../dtos/LoginDTO';
import { useAcesso } from '../hooks/useAcesso';
import type { ErrosFormulario } from '../types/ErrosFormulario';
import { validarLogin } from '../validators/validarLogin';

export function EntrarScreen({ demonstrarErro = false }: {
  demonstrarErro?: boolean;
}) {
  const navegacao = useNavegacao();
  const { registrarDTO } = useAcesso();
  const [email, setEmail] = useState(demonstrarErro ? demoEmail : '');
  const [palavraPasse, setPalavraPasse] = useState(demonstrarErro ? 'Exemplo123' : '');
  const [erros, setErros] = useState<ErrosFormulario<LoginDTO>>({});
  const [erroDemo, setErroDemo] = useState(demonstrarErro);
  function submit() {
    const form = { email, palavraPasse };
    const errors = validarLogin(form);
    setErros(errors);
    if (Object.keys(errors).length)
      return;
    registrarDTO('login', { email: email.trim(), palavraPasse });
    navegacao.iniciarAgricultor(false);
    setErroDemo(demonstrarErro);
  }
  return <AcessoScreen back title="CampoVivo" subtitle="O seu campo, sempre por perto.">
    <Image source={photos.field} style={s.fieldPhoto} />
    <View style={s.inline}><Icon name="sprout" /><View style={s.grow}><AppText variant="title">Bem-vindo de volta</AppText><AppText color={colors.secondary}>Entre para cuidar do que cresce.</AppText></View></View>
    <TextField label="Email" placeholder={demoEmail} value={email} onChangeText={text => { setEmail(text); setErroDemo(false); }} error={erros.email} invalid={erroDemo} keyboardType="email-address" autoCapitalize="none" autoCorrect={false} trailing={<Icon name="mail" />} />
    <PasswordField value={palavraPasse} onChangeText={text => { setPalavraPasse(text); setErroDemo(false); }} error={erros.palavraPasse} invalid={erroDemo} />
    {erroDemo && <AcessoNotice tone="danger">Email ou palavra-passe incorretos. Restam 4 tentativas antes do bloqueio temporário.</AcessoNotice>}
    <LocalLink right onPress={() => navegacao.abrir({ nome: 'recuperar' })}>Esqueceu-se da palavra-passe?</LocalLink>
    <Button label="Entrar" icon={<Icon name="arrow" />} onPress={submit} />
    <Button label="Criar conta de agricultor" variant="outline" onPress={() => navegacao.abrir({ nome: 'dadosPessoais' })} />
    <AppText variant="caption" color={colors.secondary}>Operadores e administradores entram com as credenciais que lhes foram atribuídas.</AppText>
    <LocalLink onPress={() => {}}>Termos de utilização · Política de privacidade</LocalLink>
  </AcessoScreen>;
}
const s = StyleSheet.create({
  grow: { flex: 1, minWidth: 0 },
  inline: { flexDirection: 'row', gap: 12, alignItems: 'center' },
  fieldPhoto: { width: '100%', height: 174, borderRadius: 14 }
});
