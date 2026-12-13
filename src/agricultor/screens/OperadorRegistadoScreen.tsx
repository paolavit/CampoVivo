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
import { empresa, operadoraDemonstracao } from '../constants/demonstracao';

export function OperadorRegistadoScreen() {
  const navegacao = useNavegacao();
  const dto = useAgricultor().ultimosDTOs.registoOperador;
  const nome = dto?.nomeCompleto ?? operadoraDemonstracao.nome;
  return <AgricultorScreen>
    <ConfirmacaoHeading tipo="userPlus" titulo="Operador registado" descricao={`${nome} foi adicionado à equipa.`} />
    <Card style={styles.card}><AppText variant="action">Credenciais de acesso</AppText>
      <Dado inline label="Nome" valor={nome} /><Dado inline label="Email" valor={dto?.email ?? operadoraDemonstracao.email} />
      <Dado inline label="Perfil" valor="Operador" /><Dado inline label="Empresa" valor={empresa.nome} />
    </Card>
    <Notice tone="warning">Partilhe a palavra-passe inicial por um meio seguro. O operador deve alterá-la no primeiro acesso.</Notice>
    <View style={styles.actions}><Button label="Ver equipa" icon={<Icon name="team" color={colors.surface} />} onPress={navegacao.voltar} /><Button label="Atribuir primeira tarefa" variant="outline" icon={<Icon name="tasks" />} onPress={() => { navegacao.abrirAba('tarefas'); navegacao.abrir({ nome: 'criarTarefa' }); }} /></View>
  </AgricultorScreen>;
}
const styles = StyleSheet.create({ card: { padding: 16, gap: 12 }, actions: { flexGrow: 1, justifyContent: 'flex-end', gap: 12, paddingTop: 64, paddingBottom: 12 } });
