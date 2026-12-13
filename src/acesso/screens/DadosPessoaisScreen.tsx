import { useNavegacao } from '../../navegacao/NavegacaoContext';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '../../components/AppText';
import { Button } from '../../components/Button';
import { TextField } from '../../components/TextField';
import { colors } from '../../theme';
import { AcessoNotice } from '../components/AcessoNotice';
import { AcessoScreen } from '../components/AcessoScreen';
import { CadastroProgress } from '../components/CadastroProgress';
import { Icon } from '../components/Icon';
import { LocalLink } from '../components/LocalLink';
import { PasswordField } from '../components/PasswordField';
import { demoEmail } from '../constants/demonstracao';
import type { DadosPessoaisDTO } from '../dtos/DadosPessoaisDTO';
import { useAcesso } from '../hooks/useAcesso';
import type { ErrosFormulario } from '../types/ErrosFormulario';
import { validarDadosPessoais } from '../validators/validarDadosPessoais';

export function DadosPessoaisScreen() {
  const navegacao = useNavegacao();
  const [form, setForm] = useState<DadosPessoaisDTO>({ nomeCompleto: '', email: '', telemovel: '', palavraPasse: '' });
  const [erros, setErros] = useState<ErrosFormulario<DadosPessoaisDTO>>({});
  const { registrarDTO } = useAcesso();
  const change = (key: keyof DadosPessoaisDTO) => (value: string) => setForm(atual => ({ ...atual, [key]: value }));
  function submit() {
    const errors = validarDadosPessoais(form);
    setErros(errors);
    if (Object.keys(errors).length)
      return;
    registrarDTO('dadosPessoais', { nomeCompleto: form.nomeCompleto.trim(), email: form.email.trim(), telemovel: form.telemovel.trim(), palavraPasse: form.palavraPasse });
    navegacao.abrir({ nome: 'empresa' });
  }
  return <AcessoScreen title="Criar conta" subtitle="Comece pelos seus dados pessoais" back>
    <CadastroProgress step={1} /><AppText color={colors.secondary}>Uma conta de agricultor para gerir a sua empresa e os seus campos.</AppText>
    <TextField label="Nome completo" placeholder="Ana Rodrigues" value={form.nomeCompleto} onChangeText={change('nomeCompleto')} error={erros.nomeCompleto} autoCapitalize="words" trailing={<Icon name="user" />} />
    <TextField label="Email" placeholder={demoEmail} value={form.email} onChangeText={change('email')} error={erros.email} autoCapitalize="none" autoCorrect={false} keyboardType="email-address" trailing={<Icon name="mail" />} />
    <TextField label="Telemóvel" placeholder="+351 912 345 678" value={form.telemovel} onChangeText={change('telemovel')} error={erros.telemovel} keyboardType="phone-pad" trailing={<Icon name="phone" />} />
    <View style={s.help}><PasswordField value={form.palavraPasse} onChangeText={change('palavraPasse')} error={erros.palavraPasse} /><AppText variant="caption" color={colors.secondary}>Use pelo menos 8 caracteres, letras e números.</AppText></View>
    <AcessoNotice tone="success">Os dados da empresa são introduzidos no passo seguinte.</AcessoNotice>
    <Button label="Continuar para a empresa" icon={<Icon name="arrow" />} onPress={submit} />
    <LocalLink onPress={() => navegacao.substituir({ nome: 'entrar' })}>Já tem conta? Entrar</LocalLink>
  </AcessoScreen>;
}
const s = StyleSheet.create({
  help: { gap: 6 }
});
