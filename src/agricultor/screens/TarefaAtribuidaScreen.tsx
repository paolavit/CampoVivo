import { useNavegacao } from '../../navegacao/NavegacaoContext';
import { StyleSheet, View } from 'react-native';
import { AppText } from '../../components/AppText';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { Notice } from '../../components/Notice';
import { colors } from '../../theme';
import { AgricultorScreen } from '../components/AgricultorScreen';
import { ConfirmacaoHeading } from '../components/ConfirmacaoHeading';
import { Dado } from '../components/Dado';
import { Icon } from '../components/Icon';
import { useAgricultor } from '../hooks/useAgricultor';
import { catalogo, tarefaDemonstracao } from '../constants/demonstracao';

export function TarefaAtribuidaScreen() {
  const navegacao = useNavegacao();
  const { ultimosDTOs, operadores } = useAgricultor();
  const tarefa = ultimosDTOs.criacaoTarefa ?? tarefaDemonstracao;
  const operador = operadores.find(o => o.id === tarefa.operadorId);
  return <AgricultorScreen>
    <ConfirmacaoHeading tipo="send" titulo="Tarefa atribuída" descricao={`Tarefa registada para ${operador?.nome ?? "o operador selecionado"}.`} />
    <Card style={styles.card}><AppText variant="action">{tarefa.titulo} · Prioridade {tarefa.prioridade}</AppText>
      {tarefa.parcelaId && <Dado inline label="Parcela" valor={catalogo.parcelas.find(p => p.id === tarefa.parcelaId)?.nome ?? tarefa.parcelaId} />}
      <Dado inline label="Campo" valor={catalogo.campos.find(c => c.id === tarefa.campoId)?.nome ?? tarefa.campoId} />
      <Dado inline label="Operador" valor={operador?.nome ?? tarefa.operadorId} /><Dado inline label="Prazo" valor={`${tarefa.data} · ${tarefa.hora}`} />
    </Card>
    <Notice>A tarefa aparece na lista de tarefas pendentes.</Notice>
    <View style={styles.actions}><Button label="Ver tarefas da empresa" icon={<Icon name="tasks" color={colors.surface} />} onPress={() => navegacao.abrirAba('tarefas')} /><Button label="Criar outra tarefa" variant="outline" icon={<Icon name="plus" />} onPress={() => navegacao.substituir({ nome: 'criarTarefa' })} /></View>
  </AgricultorScreen>;
}
const styles = StyleSheet.create({ card: { padding: 16, gap: 12 }, actions: { flexGrow: 1, justifyContent: 'flex-end', gap: 12, paddingTop: 64, paddingBottom: 12 } });
