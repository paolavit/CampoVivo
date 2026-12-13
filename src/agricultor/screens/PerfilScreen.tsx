import { useNavegacao } from '../../navegacao/NavegacaoContext';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '../../components/AppText';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { StatusBadge } from '../../components/StatusBadge';
import { colors } from '../../theme';
import { AgricultorScreen } from '../components/AgricultorScreen';
import { Dado } from '../components/Dado';
import { Icon } from '../components/Icon';
import { OpcaoConta } from '../components/OpcaoConta';
import { PessoaCard } from '../components/PessoaCard';
import { agricultora, catalogo, empresa } from '../constants/demonstracao';
import { useAgricultor } from '../hooks/useAgricultor';

export function PerfilScreen() {
  const navegacao = useNavegacao();
  const { notificacoes } = useAgricultor();
  const naoLidas = notificacoes.filter(n => n.empresaId === empresa.id && !n.lida).length;
  return <AgricultorScreen title="Perfil e empresa" subtitle="A sua conta de agricultor" aba="Perfil">
    <PessoaCard nome={agricultora.nome} iniciais="AR" detalhe={`Agricultor · ${empresa.nome}`} />
    <Card style={styles.card}><View style={styles.row}><AppText variant="subtitle" style={styles.grow}>Dados pessoais</AppText><Pressable accessibilityRole="button" accessibilityLabel="Editar dados pessoais" style={styles.edit}><AppText variant="caption" color={colors.primaryMain}>Editar</AppText></Pressable></View>
      <Dado label="Email" valor={agricultora.email} /><Dado label="Telemóvel" valor={agricultora.telemovel} />
    </Card>
    <Card style={styles.card}><View style={styles.row}><AppText variant="subtitle" style={styles.grow}>Dados da empresa</AppText><Pressable accessibilityRole="button" accessibilityLabel="Editar dados da empresa" style={styles.edit}><AppText variant="caption" color={colors.primaryMain}>Editar</AppText></Pressable></View>
      <Dado label="Nome fiscal" valor={empresa.nome} /><Dado label="NIF" valor={empresa.nif} /><Dado label="Morada" valor={empresa.morada} />
      <View style={styles.row}><StatusBadge label={`${catalogo.campos.filter(c => c.empresaId === empresa.id).length} campos`} tone="success" /><StatusBadge label={`${catalogo.operadores.filter(o => o.empresaId === empresa.id).length} operadores`} tone="success" /></View>
    </Card>
    <Card style={styles.options}><OpcaoConta title="Equipa / Operadores" subtitle="Gerir acessos da empresa" icon="team" onPress={() => navegacao.abrir({ nome: 'equipa' })} /><OpcaoConta title="Tipos de cultivo" subtitle="Catálogo da empresa" icon="sprout" onPress={() => navegacao.abrir({ nome: 'tiposCultivo' })} /><OpcaoConta title="Notificações" subtitle={`${naoLidas} não lidas`} icon="bell" onPress={() => navegacao.abrirAba('alertas')} /></Card>
    <Button label="Terminar sessão" variant="outline" icon={<Icon name="logout" />} onPress={navegacao.sair} />
  </AgricultorScreen>;
}
const styles = StyleSheet.create({ card: { padding: 16, gap: 16 }, row: { flexDirection: 'row', alignItems: 'center', gap: 12 }, grow: { flex: 1 }, edit: { minHeight: 44, minWidth: 44, alignItems: 'flex-end', justifyContent: 'center' }, options: { padding: 16, gap: 12 } });
