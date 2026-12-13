import { useEffect, useState } from 'react';
import { BackHandler, Modal, StyleSheet, View } from 'react-native';
import { NavegacaoContext, type Aba, type Rota } from './NavegacaoContext';
import { useCampos } from '../agricultor/campos/hooks/useCampos';
import { useParcelas } from '../agricultor/parcelas/hooks/useParcelas';
import { BoasVindasScreen } from '../acesso/screens/BoasVindasScreen';
import { EntrarScreen } from '../acesso/screens/EntrarScreen';
import { RecuperarSenhaScreen } from '../acesso/screens/RecuperarSenhaScreen';
import { EmailEnviadoScreen } from '../acesso/screens/EmailEnviadoScreen';
import { DadosPessoaisScreen } from '../acesso/screens/DadosPessoaisScreen';
import { EmpresaScreen } from '../acesso/screens/EmpresaScreen';
import { ContaCriadaScreen } from '../acesso/screens/ContaCriadaScreen';
import { OsSeusCamposScreen } from '../agricultor/campos/screens/OsSeusCamposScreen';
import { DetalheCampoScreen } from '../agricultor/campos/screens/DetalheCampoScreen';
import { MapaGlobalScreen } from '../agricultor/campos/screens/MapaGlobalScreen';
import { EditarCampoScreen } from '../agricultor/campos/screens/EditarCampoScreen';
import { TarefasScreen } from '../agricultor/screens/TarefasScreen';
import { CriarTarefaScreen } from '../agricultor/screens/CriarTarefaScreen';
import { TarefaAtribuidaScreen } from '../agricultor/screens/TarefaAtribuidaScreen';
import { EquipaScreen } from '../agricultor/screens/EquipaScreen';
import { RegistarOperadorScreen } from '../agricultor/screens/RegistarOperadorScreen';
import { OperadorRegistadoScreen } from '../agricultor/screens/OperadorRegistadoScreen';
import { NotificacoesScreen } from '../agricultor/screens/NotificacoesScreen';
import { PerfilScreen } from '../agricultor/screens/PerfilScreen';
import { ParcelasScreen } from '../agricultor/parcelas/screens/ParcelasScreen';
import { DetalheParcelaScreen } from '../agricultor/parcelas/screens/DetalheParcelaScreen';
import { EditarParcelaScreen } from '../agricultor/parcelas/screens/EditarParcelaScreen';
import { CodigoQrScreen, ParcelaCriadaScreen } from '../agricultor/parcelas/screens/CodigoQrScreen';
import { EstatisticasParcelaScreen } from '../agricultor/parcelas/screens/EstatisticasParcelaScreen';
import { HistoricoParcelaScreen } from '../agricultor/parcelas/screens/HistoricoParcelaScreen';
import { TiposCultivoScreen } from '../agricultor/parcelas/screens/TiposCultivoScreen';
import { EditarPlantacaoScreen } from '../agricultor/parcelas/screens/EditarPlantacaoScreen';

function modal(rota: Rota) {
  return rota.nome === 'criarTarefa' || rota.nome === 'registarOperador' || rota.nome === 'codigoQr';
}

export function FluxosAgricultor() {
  const [pilha, setPilha] = useState<Rota[]>([{ nome: 'boasVindas' }]);
  const { iniciarCampos } = useCampos();
  const { iniciarParcelas } = useParcelas();
  const atual = pilha[pilha.length - 1];

  function voltar() {
    setPilha(rotas => rotas.length > 1 ? rotas.slice(0, -1) : rotas);
  }

  useEffect(() => {
    const evento = BackHandler.addEventListener('hardwareBackPress', () => {
      if (pilha.length === 1) return false;
      voltar();
      return true;
    });
    return () => evento.remove();
  }, [pilha.length]);

  return (
    <NavegacaoContext.Provider value={{
      abrir: rota => setPilha(rotas => [...rotas, rota]),
      substituir: rota => setPilha(rotas => [...rotas.slice(0, -1), rota]),
      voltar,
      abrirAba: (nome: Aba) => setPilha(rotas => rotas.length === 1 && rotas[0].nome === nome ? rotas : [{ nome }]),
      mostrarParcelas: (campoId, eliminada) => setPilha(rotas => {
        const indice = rotas.findLastIndex(rota => rota.nome === 'parcelas' && rota.campoId === campoId);
        const campo = rotas.findLastIndex(rota => rota.nome === 'campo' && rota.campoId === campoId);
        const anteriores = rotas.slice(0, indice >= 0 ? indice : Math.max(1, campo + 1));
        const anterior = rotas[indice];
        const versao = anterior?.nome === 'parcelas' ? (anterior.versao ?? 0) + 1 : 1;
        return [...anteriores, { nome: 'parcelas', campoId, eliminada, versao }];
      }),
      concluirEdicaoCampo: campoId => setPilha(rotas => {
        const anteriores = rotas.slice(0, -1);
        const anterior = anteriores[anteriores.length - 1];
        if (anterior?.nome === 'campo') anteriores.pop();
        const versao = anterior?.nome === 'campo' ? (anterior.versao ?? 0) + 1 : 1;
        return [...anteriores, { nome: 'campo', campoId, guardado: true, versao }];
      }),
      iniciarAgricultor: novoRegisto => {
        iniciarCampos(novoRegisto);
        iniciarParcelas(novoRegisto);
        setPilha([{ nome: 'campos' }]);
      },
      sair: () => setPilha([{ nome: 'boasVindas' }]),
    }}>
      {pilha.map((rota, indice) => {
        if (modal(rota)) return null;
        const visivel = indice === pilha.length - (modal(atual) ? 2 : 1);
        const versao = rota.nome === 'campo' || rota.nome === 'parcelas' ? rota.versao ?? 0 : 0;
        return <View key={`${indice}-${rota.nome}-${versao}`} style={visivel ? styles.flex : styles.oculto}>
          {renderizar(rota)}
        </View>;
      })}
      {modal(atual) && (
        <Modal animationType="slide" transparent onRequestClose={voltar}>
          <View style={styles.modal} accessibilityViewIsModal>
            {renderizar(atual)}
          </View>
        </Modal>
      )}
    </NavegacaoContext.Provider>
  );
}

function renderizar(rota: Rota) {
  switch (rota.nome) {
    case 'boasVindas': return <BoasVindasScreen />;
    case 'entrar': return <EntrarScreen />;
    case 'recuperar': return <RecuperarSenhaScreen />;
    case 'emailEnviado': return <EmailEnviadoScreen />;
    case 'dadosPessoais': return <DadosPessoaisScreen />;
    case 'empresa': return <EmpresaScreen />;
    case 'contaCriada': return <ContaCriadaScreen />;
    case 'campos': return <OsSeusCamposScreen />;
    case 'campo': return <DetalheCampoScreen campoId={rota.campoId} guardado={rota.guardado} />;
    case 'editarCampo': return <EditarCampoScreen campoId={rota.campoId} previa={rota.campoId ? 'editar' : 'criar'} />;
    case 'mapa': return <MapaGlobalScreen />;
    case 'parcelas': return <ParcelasScreen campoId={rota.campoId} eliminadaId={rota.eliminada} />;
    case 'parcela': return <DetalheParcelaScreen campoId={rota.campoId} parcelaId={rota.parcelaId} />;
    case 'editarParcela': return <EditarParcelaScreen campoId={rota.campoId} parcelaId={rota.parcelaId} criar={rota.criar} />;
    case 'parcelaCriada': return <ParcelaCriadaScreen campoId={rota.campoId} parcelaId={rota.parcelaId} />;
    case 'codigoQr': return <CodigoQrScreen campoId={rota.campoId} parcelaId={rota.parcelaId} />;
    case 'estatisticas': return <EstatisticasParcelaScreen campoId={rota.campoId} parcelaId={rota.parcelaId} />;
    case 'historico': return <HistoricoParcelaScreen campoId={rota.campoId} parcelaId={rota.parcelaId} />;
    case 'tiposCultivo': return <TiposCultivoScreen />;
    case 'editarPlantacao': return <EditarPlantacaoScreen campoId={rota.campoId} parcelaId={rota.parcelaId} criar={rota.criar} />;
    case 'tarefas': return <TarefasScreen />;
    case 'criarTarefa': return <CriarTarefaScreen />;
    case 'tarefaAtribuida': return <TarefaAtribuidaScreen />;
    case 'equipa': return <EquipaScreen />;
    case 'registarOperador': return <RegistarOperadorScreen />;
    case 'operadorRegistado': return <OperadorRegistadoScreen />;
    case 'alertas': return <NotificacoesScreen />;
    case 'perfil': return <PerfilScreen />;
  }
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  oculto: { display: 'none' },
  modal: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)' },
});
