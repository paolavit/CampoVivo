import { useNavegacao } from '../../navegacao/NavegacaoContext';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '../../components/AppText';
import { Button } from '../../components/Button';
import { TextField } from '../../components/TextField';
import { colors } from '../../theme';
import { AcessoNotice } from '../components/AcessoNotice';
import { AcessoScreen } from '../components/AcessoScreen';
import { CadastroProgress } from '../components/CadastroProgress';
import { Icon } from '../components/Icon';
import { LocalLink } from '../components/LocalLink';
import type { EmpresaDTO } from '../dtos/EmpresaDTO';
import { useAcesso } from '../hooks/useAcesso';
import type { ErrosFormulario } from '../types/ErrosFormulario';
import { validarEmpresa } from '../validators/validarEmpresa';

export function EmpresaScreen() {
  const navegacao = useNavegacao();
  const [form, setForm] = useState<EmpresaDTO>({ nomeEmpresa: '', nif: '', morada: '', codigoPostal: '', localidade: '', localizacao: '', aceitouTermos: false });
  const [erros, setErros] = useState<ErrosFormulario<EmpresaDTO>>({});
  const { registrarDTO } = useAcesso();
  const change = (key: Exclude<keyof EmpresaDTO, 'aceitouTermos'>) => (value: string) => setForm(atual => ({ ...atual, [key]: value }));
  function submit() {
    const errors = validarEmpresa(form);
    setErros(errors);
    if (Object.keys(errors).length)
      return;
    registrarDTO('empresa', { nomeEmpresa: form.nomeEmpresa.trim(), nif: form.nif.replace(/\s/g, ''), morada: form.morada.trim(), codigoPostal: form.codigoPostal.trim(), localidade: form.localidade.trim(), localizacao: form.localizacao.trim(), aceitouTermos: form.aceitouTermos });
    navegacao.abrir({ nome: 'contaCriada' });
  }
  return <AcessoScreen title="A sua empresa" subtitle="Dados fiscais e localização" back>
    <CadastroProgress step={2} />
    <TextField label="Nome da empresa" placeholder="Veiga Verde, Lda." value={form.nomeEmpresa} onChangeText={change('nomeEmpresa')} error={erros.nomeEmpresa} trailing={<Icon name="building" />} />
    <View style={s.help}><TextField label="NIF" placeholder="509 123 456" value={form.nif} onChangeText={change('nif')} error={erros.nif} keyboardType="number-pad" /><AppText variant="caption" color={colors.secondary}>Exemplo ilustrativo de dados fiscais.</AppText></View>
    <TextField label="Morada" placeholder="Rua do Lameiro, 18" value={form.morada} onChangeText={change('morada')} error={erros.morada} />
    <View style={s.inline}><View style={s.grow}><TextField label="Código postal" placeholder="5300-001" value={form.codigoPostal} onChangeText={change('codigoPostal')} error={erros.codigoPostal} keyboardType="numbers-and-punctuation" /></View><View style={s.grow}><TextField label="Localidade" placeholder="Bragança" value={form.localidade} onChangeText={change('localidade')} error={erros.localidade} /></View></View>
    <TextField label="Localização" placeholder="Bragança, Portugal" value={form.localizacao} onChangeText={change('localizacao')} error={erros.localizacao} trailing={<Icon name="pin" />} />
    <AcessoNotice tone="success">Os seus campos e operadores ficam associados apenas a esta empresa.</AcessoNotice>
    <Pressable accessibilityRole="checkbox" accessibilityLabel="Aceito os Termos de utilização e a Política de privacidade" accessibilityState={{ checked: form.aceitouTermos }} onPress={() => setForm(atual => ({ ...atual, aceitouTermos: !atual.aceitouTermos }))} style={s.terms}>
      {form.aceitouTermos ? <Icon name="checkbox" /> : <View style={s.unchecked} />}<AppText variant="caption" style={s.grow}>Aceito os Termos de utilização e a Política de privacidade.</AppText>
    </Pressable>
    {erros.aceitouTermos && <AppText variant="caption" color={colors.dangerText} accessibilityLiveRegion="polite">{erros.aceitouTermos}</AppText>}
    <Button label="Criar conta de agricultor" icon={<Icon name="check" />} onPress={submit} />
    <LocalLink onPress={navegacao.voltar}>Voltar aos dados pessoais</LocalLink>
  </AcessoScreen>;
}
const s = StyleSheet.create({
  grow: { flex: 1, minWidth: 0 },
  inline: { flexDirection: 'row', gap: 12, alignItems: 'center' },
  help: { gap: 6 },
  terms: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 44 },
  unchecked: { height: 22, width: 22, borderWidth: 1, borderColor: colors.primaryMain, borderRadius: 3 }
});
