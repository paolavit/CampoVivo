import { useNavegacao } from '../../navegacao/NavegacaoContext';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '../../components/AppText';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { Notice } from '../../components/Notice';
import { TextField } from '../../components/TextField';
import { colors } from '../../theme';
import { AgricultorScreen } from '../components/AgricultorScreen';
import { Dado } from '../components/Dado';
import { Icon } from '../components/Icon';
import { PasswordField } from '../components/PasswordField';
import { empresa } from '../constants/demonstracao';
import type { RegistarOperadorDTO } from '../dtos/RegistarOperadorDTO';
import { useAgricultor } from '../hooks/useAgricultor';
import type { ErrosFormulario } from '../types/ErrosFormulario';
import type { RegistarOperadorFormulario } from '../types/RegistarOperadorFormulario';
import { validarRegistarOperador } from '../validators/validarRegistarOperador';

export function RegistarOperadorScreen() {
  const navegacao = useNavegacao();
  const [form, setForm] = useState<RegistarOperadorFormulario>({ nomeCompleto: '', email: '', telemovel: '', palavraPasseInicial: '', confirmarPalavraPasse: '' });
  const [erros, setErros] = useState<ErrosFormulario<RegistarOperadorFormulario>>({});
  const { registrarDTO } = useAgricultor();
  function alterar(chave: keyof RegistarOperadorFormulario, valor: string) { setForm(atual => ({ ...atual, [chave]: valor })); }
  function submeter() {
    const novosErros = validarRegistarOperador(form);
    setErros(novosErros);
    if (Object.keys(novosErros).length) return;
    const dto: RegistarOperadorDTO = {
      empresaId: empresa.id, perfil: 'operador', nomeCompleto: form.nomeCompleto.trim(),
      email: form.email.trim(), telemovel: form.telemovel.trim(), palavraPasseInicial: form.palavraPasseInicial,
    };
    registrarDTO('registoOperador', dto);
    navegacao.substituir({ nome: 'operadorRegistado' });
  }
  return <AgricultorScreen title="Registar operador" subtitle="Novo acesso à sua empresa" modal>
    <Card style={styles.fixed}><View style={styles.row}><View style={styles.column}><Dado label="Papel fixo" valor="Operador" /></View><View style={styles.column}><Dado label="Empresa fixa" valor={empresa.nome} /></View></View>
      <AppText variant="caption" color={colors.secondary}>Este registo não atribui permissões de agricultor.</AppText>
    </Card>
    <TextField label="Nome completo" value={form.nomeCompleto} onChangeText={v => alterar('nomeCompleto', v)} error={erros.nomeCompleto} placeholder="Sofia Almeida" autoComplete="off" />
    <TextField label="Email" value={form.email} onChangeText={v => alterar('email', v)} error={erros.email} placeholder="sofia@veigaverde.pt" autoCapitalize="none" keyboardType="email-address" autoCorrect={false} autoComplete="off" />
    <TextField label="Telemóvel" value={form.telemovel} onChangeText={v => alterar('telemovel', v)} error={erros.telemovel} placeholder="+351 914 567 890" keyboardType="phone-pad" autoComplete="off" />
    <View style={styles.help}><PasswordField label="Palavra-passe inicial" value={form.palavraPasseInicial} onChangeText={v => alterar('palavraPasseInicial', v)} error={erros.palavraPasseInicial} /><AppText variant="caption" color={colors.secondary}>Defina credenciais iniciais de acesso.</AppText></View>
    <PasswordField label="Confirmar palavra-passe" value={form.confirmarPalavraPasse} onChangeText={v => alterar('confirmarPalavraPasse', v)} error={erros.confirmarPalavraPasse} />
    <Notice>Após o registo, entregue as credenciais ao operador por um meio seguro. O envio de convite não está incluído neste modelo.</Notice>
    <Button label="Registar operador" icon={<Icon name="userPlus" color={colors.surface} />} onPress={submeter} />
    <AppText variant="caption" color={colors.secondary}>O novo operador ficará disponível para receber tarefas da {empresa.nome}</AppText>
  </AgricultorScreen>;
}
const styles = StyleSheet.create({ fixed: { padding: 16, backgroundColor: colors.primaryTint, gap: 12 }, row: { flexDirection: 'row', gap: 12 }, column: { flex: 1 }, help: { gap: 6 } });
