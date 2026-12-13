import { createContext, useRef, useState, type ReactNode } from 'react';
import type { CriarParcelaDTO } from '../dtos/CriarParcelaDTO';
import type { EditarParcelaDTO } from '../dtos/EditarParcelaDTO';
import type { EliminarParcelaDTO } from '../dtos/EliminarParcelaDTO';
import type { CriarTipoCultivoDTO } from '../dtos/CriarTipoCultivoDTO';
import type { EditarTipoCultivoDTO } from '../dtos/EditarTipoCultivoDTO';
import type { EliminarTipoCultivoDTO } from '../dtos/EliminarTipoCultivoDTO';
import type { CriarPlantacaoDTO } from '../dtos/CriarPlantacaoDTO';
import type { EditarPlantacaoDTO } from '../dtos/EditarPlantacaoDTO';
import type { AcaoPlantacaoDTO } from '../dtos/AcaoPlantacaoDTO';
import { registarDTONaConsola } from '../../../utils/registarDTONaConsola';

import { parcelas, quintaDaVeiga } from '../constants/demonstracao';

export type ParcelaLocal = {
  campoId: string;
  id: string;
  nome: string;
  area: number;
  fase: string;
  status: string;
  plantacaoId?: string;
  localizacaoLimites?: string;
  eliminada?: boolean;
};

const parcelasIniciais: ParcelaLocal[] = parcelas.map(parcela => ({ ...parcela, campoId: quintaDaVeiga.id }));

type ParcelasDTOs = {
  criarParcela: CriarParcelaDTO;
  editarParcela: EditarParcelaDTO;
  eliminarParcela: EliminarParcelaDTO;
  criarTipoCultivo: CriarTipoCultivoDTO;
  editarTipoCultivo: EditarTipoCultivoDTO;
  eliminarTipoCultivo: EliminarTipoCultivoDTO;
  criarPlantacao: CriarPlantacaoDTO;
  editarPlantacao: EditarPlantacaoDTO;
  arquivarPlantacao: AcaoPlantacaoDTO;
  eliminarPlantacao: AcaoPlantacaoDTO;
};

type ParcelasContextValue = {
  ultimosDTOs: Partial<ParcelasDTOs>;
  parcelasLocais: ParcelaLocal[];
  iniciarParcelas: (vazio: boolean) => void;
  guardarParcela: (dto: CriarParcelaDTO, parcelaId?: string) => string;
  eliminarParcela: (parcelaId: string) => void;
  restaurarParcela: (parcelaId: string) => void;
  atualizarPlantacao: (parcelaId: string, plantacaoId?: string) => void;
  registrarDTO: <K extends keyof ParcelasDTOs>(tipo: K, dto: ParcelasDTOs[K]) => void;
};

export const ParcelasContext = createContext<ParcelasContextValue | undefined>(undefined);

export function ParcelasProvider({ children }: { children: ReactNode }) {
  const [ultimosDTOs, setUltimosDTOs] = useState<Partial<ParcelasDTOs>>({});

  const [parcelasLocais, setParcelas] = useState(parcelasIniciais);
  const sequencia = useRef(parcelas.length);
  const iniciarParcelas = (vazio: boolean) => setParcelas(vazio ? [] : parcelasIniciais);

  function guardarParcela(dto: CriarParcelaDTO, parcelaId?: string) {
    const id = parcelaId ?? `P${String(++sequencia.current).padStart(2, '0')}`;
    const valores = { campoId: dto.campoId, nome: dto.nome, area: dto.areaHectares, localizacaoLimites: dto.localizacaoLimites };
    if (parcelaId) {
      registrarDTO('editarParcela', { ...dto, parcelaId });
      setParcelas(atuais => atuais.map(parcela => parcela.id === id ? { ...parcela, ...valores } : parcela));
    } else {
      registrarDTO('criarParcela', dto);
      setParcelas(atuais => [...atuais, { ...valores, id, fase: 'Sem plantação ativa', status: 'Disponível' }]);
    }
    return id;
  }

  function marcarEliminada(parcelaId: string, eliminada: boolean) {
    setParcelas(atuais => atuais.map(parcela => parcela.id === parcelaId ? { ...parcela, eliminada } : parcela));
  }

  function eliminarParcela(parcelaId: string) {
    registrarDTO('eliminarParcela', { parcelaId });
    marcarEliminada(parcelaId, true);
  }

  function atualizarPlantacao(parcelaId: string, plantacaoId?: string) {
    setParcelas(atuais => atuais.map(parcela => parcela.id === parcelaId ? {
      ...parcela, plantacaoId,
      fase: plantacaoId ? 'Plantação' : 'Sem plantação ativa',
      status: plantacaoId ? 'Em acompanhamento' : 'Disponível',
    } : parcela));
  }

  function registrarDTO<K extends keyof ParcelasDTOs>(tipo: K, dto: ParcelasDTOs[K]) {
    registarDTONaConsola('Parcelas', tipo, dto);
    setUltimosDTOs(atual => ({ ...atual, [tipo]: { ...dto } }));
  }

  return <ParcelasContext.Provider value={{
    ultimosDTOs, registrarDTO, parcelasLocais, iniciarParcelas, guardarParcela, eliminarParcela,
    restaurarParcela: parcelaId => marcarEliminada(parcelaId, false),
    atualizarPlantacao,
  }}>{children}</ParcelasContext.Provider>;
}
