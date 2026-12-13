import { createContext, useState, type ReactNode } from 'react';
import type { AgricultorDTOs } from '../types/AgricultorDTOs';
import type { Notificacao, Operador, Tarefa } from '../types/DadosAgricultor';
import { catalogo, empresa, notificacoesIniciais, tarefas } from '../constants/demonstracao';
import { registarDTONaConsola } from '../../utils/registarDTONaConsola';

type AgricultorContextValue = {
  ultimosDTOs: Partial<AgricultorDTOs>;
  notificacoes: readonly Notificacao[];
  tarefasDaEmpresa: readonly Tarefa[];
  operadores: readonly Operador[];
  registrarDTO: <K extends 'criacaoTarefa' | 'registoOperador'>(tipo: K, dto: AgricultorDTOs[K]) => void;
  marcarComoLidas: () => void;
};
export const AgricultorContext = createContext<AgricultorContextValue | undefined>(undefined);

export function AgricultorProvider({ children }: { children: ReactNode }) {
  const [estado, setEstado] = useState<{
    ultimosDTOs: Partial<AgricultorDTOs>; notificacoes: Notificacao[];
    tarefasDaEmpresa: Tarefa[]; operadores: Operador[]; sequencia: number;
  }>(() => ({ ultimosDTOs: {}, notificacoes: notificacoesIniciais.map(n => ({ ...n })), tarefasDaEmpresa: [...tarefas], operadores: [...catalogo.operadores], sequencia: 0 }));

  function registrarDTO<K extends 'criacaoTarefa' | 'registoOperador'>(tipo: K, dto: AgricultorDTOs[K]) {
    registarDTONaConsola('Agricultor', tipo, dto);
    setEstado(atual => {
      const sequencia = atual.sequencia + 1;
      const id = `local-${sequencia}`;
      const ultimosDTOs = { ...atual.ultimosDTOs, [tipo]: { ...dto } };
      if ('titulo' in dto) {
        const destino = catalogo.parcelas.find(parcela => parcela.id === dto.parcelaId)?.nome
          ?? catalogo.campos.find(campo => campo.id === dto.campoId)?.nome ?? 'Campo';
        const tarefa: Tarefa = { id, titulo: dto.titulo, destino, campoId: dto.campoId, operadorId: dto.operadorId,
          estado: 'pendente', prioridade: dto.prioridade, data: dto.data, hora: dto.hora };
        return { ...atual, sequencia, ultimosDTOs, tarefasDaEmpresa: [...atual.tarefasDaEmpresa, tarefa] };
      }
      const operador: Operador = { id, empresaId: dto.empresaId, nome: dto.nomeCompleto,
        iniciais: dto.nomeCompleto.split(/\s+/).slice(0, 2).map(nome => nome[0]).join('').toUpperCase(),
        email: dto.email, telemovel: dto.telemovel, pendentes: 0, emCurso: 0, concluidas: 0, resumo: 'Operador registado' };
      return { ...atual, sequencia, ultimosDTOs, operadores: [...atual.operadores, operador] };
    });
  }
  function marcarComoLidas() {
    const idsPorLer = estado.notificacoes.filter(n => n.empresaId === empresa.id && !n.lida).map(n => n.id);
    if (idsPorLer.length > 0) registarDTONaConsola('Agricultor', 'leituraNotificacoes', { empresaId: empresa.id, notificacaoIds: idsPorLer });
    setEstado(atual => {
      const notificacaoIds = atual.notificacoes.filter(n => n.empresaId === empresa.id && !n.lida).map(n => n.id);
      if (notificacaoIds.length === 0) return atual;
      const dto: AgricultorDTOs['leituraNotificacoes'] = { empresaId: empresa.id, notificacaoIds };
      return {
        ...atual,
        ultimosDTOs: { ...atual.ultimosDTOs, leituraNotificacoes: dto },
        notificacoes: atual.notificacoes.map(n => notificacaoIds.includes(n.id) ? { ...n, lida: true } : n),
      };
    });
  }
  return <AgricultorContext.Provider value={{ ...estado, registrarDTO, marcarComoLidas }}>{children}</AgricultorContext.Provider>;
}
