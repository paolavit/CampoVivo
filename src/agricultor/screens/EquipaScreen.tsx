import { useNavegacao } from '../../navegacao/NavegacaoContext';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '../../components/AppText';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { StatusBadge } from '../../components/StatusBadge';
import { TextField } from '../../components/TextField';
import { colors } from '../../theme';
import { AgricultorScreen } from '../components/AgricultorScreen';
import { Dado } from '../components/Dado';
import { Icon } from '../components/Icon';
import { PessoaCard } from '../components/PessoaCard';
import { useAgricultor } from '../hooks/useAgricultor';
import { empresa } from '../constants/demonstracao';

export function EquipaScreen() {
  const navegacao = useNavegacao();
  const { operadores } = useAgricultor();
  const [pesquisa, setPesquisa] = useState('');
  const [selecionadoId, setSelecionadoId] = useState(operadores[0]?.id);
  const selecionado = operadores.find(o => o.id === selecionadoId);
  const termo = pesquisa.trim().toLocaleLowerCase('pt-PT');
  const visiveis = operadores.filter(o => `${o.nome} ${o.email}`.toLocaleLowerCase('pt-PT').includes(termo));
  return <AgricultorScreen title="A sua equipa" subtitle={`${operadores.length} operadores · ${empresa.nome}`} back>
    <TextField label="Pesquisar operador" value={pesquisa} onChangeText={setPesquisa} placeholder="Nome ou email" autoCapitalize="none" trailing={<Icon name="search" color={colors.secondary} />} />
    {visiveis.map(o => <PessoaCard key={o.id} nome={o.nome} iniciais={o.iniciais} detalhe={`${o.pendentes} ${o.pendentes === 1 ? 'pendente' : 'pendentes'} · ${o.emCurso ? `${o.emCurso} em curso` : `${o.concluidas} concluídas`}`} selected={selecionadoId === o.id} onPress={() => setSelecionadoId(o.id)} />)}
    {visiveis.length === 0 && <AppText color={colors.secondary}>Nenhum operador encontrado.</AppText>}
    {selecionado && <><AppText variant="subtitle">Operador selecionado</AppText>
      <Card style={styles.detail}>
        <View style={styles.row}><AppText variant="subtitle" style={styles.grow}>{selecionado.nome}</AppText><StatusBadge label="Operador" tone="success" /></View>
        <Dado label="Email" valor={selecionado.email} /><Dado label="Telemóvel" valor={selecionado.telemovel} /><Dado label="Empresa" valor={empresa.nome} />
        <AppText variant="caption" color={colors.secondary}>{selecionado.resumo}</AppText>
      </Card></>}
    <Button label="Registar operador" icon={<Icon name="userPlus" color={colors.surface} />} onPress={() => navegacao.abrir({ nome: 'registarOperador' })} />
    <AppText variant="caption" color={colors.secondary}>Os operadores só acedem às suas tarefas e às parcelas associadas.</AppText>
  </AgricultorScreen>;
}
const styles = StyleSheet.create({ detail: { backgroundColor: colors.primaryTint, padding: 16, gap: 12 }, row: { flexDirection: 'row', alignItems: 'center', gap: 8 }, grow: { flex: 1 } });
