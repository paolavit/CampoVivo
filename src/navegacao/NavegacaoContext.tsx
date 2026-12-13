import { createContext, useContext } from 'react';

export type Aba = 'campos' | 'mapa' | 'tarefas' | 'alertas' | 'perfil';

type RotaIndependente = Aba | 'boasVindas' | 'entrar' | 'recuperar' | 'emailEnviado'
  | 'dadosPessoais' | 'empresa' | 'contaCriada' | 'equipa' | 'tiposCultivo'
  | 'criarTarefa' | 'tarefaAtribuida' | 'registarOperador' | 'operadorRegistado';

export type Rota =
  | { nome: RotaIndependente }
  | { nome: 'campo'; campoId: string; guardado?: boolean; versao?: number }
  | { nome: 'editarCampo'; campoId?: string }
  | { nome: 'parcelas'; campoId: string; eliminada?: string; versao?: number }
  | { nome: 'parcela' | 'estatisticas' | 'historico' | 'codigoQr' | 'parcelaCriada'; campoId: string; parcelaId: string }
  | { nome: 'editarParcela' | 'editarPlantacao'; campoId: string; parcelaId?: string; criar?: boolean };

type Navegacao = {
  abrir: (rota: Rota) => void;
  substituir: (rota: Rota) => void;
  voltar: () => void;
  abrirAba: (aba: Aba) => void;
  mostrarParcelas: (campoId: string, eliminada?: string) => void;
  concluirEdicaoCampo: (campoId: string) => void;
  iniciarAgricultor: (novoRegisto: boolean) => void;
  sair: () => void;
};

const semAcao = () => {};
const navegacaoIsolada: Navegacao = {
  abrir: semAcao, substituir: semAcao, voltar: semAcao, abrirAba: semAcao,
  mostrarParcelas: semAcao, concluirEdicaoCampo: semAcao, iniciarAgricultor: semAcao, sair: semAcao,
};
export const NavegacaoContext = createContext(navegacaoIsolada);

export function useNavegacao() {
  return useContext(NavegacaoContext) ?? navegacaoIsolada;
}
