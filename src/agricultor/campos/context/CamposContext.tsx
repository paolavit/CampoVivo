import { createContext, useRef, useState, type ReactNode } from 'react';
import { camposDemonstracao, type Campo } from '../constants/demonstracao';
import type { CriarCampoDTO } from '../dtos/CriarCampoDTO';
import type { EditarCampoDTO } from '../dtos/EditarCampoDTO';
import type { ConfirmarCoordenadasDTO } from '../dtos/ConfirmarCoordenadasDTO';
import type { EliminarCampoDTO } from '../dtos/EliminarCampoDTO';
import { registarDTONaConsola } from '../../../utils/registarDTONaConsola';

type CamposDTOs = {
  criar: CriarCampoDTO;
  editar: EditarCampoDTO;
  coordenadas: ConfirmarCoordenadasDTO;
  eliminar: EliminarCampoDTO;
};

type CamposContextValue = {
  ultimosDTOs: Partial<CamposDTOs>;
  campos: Campo[];
  iniciarCampos: (vazio: boolean) => void;
  guardarCampo: (dto: CriarCampoDTO, campoId?: string) => string;
  eliminarCampo: (campoId: string) => void;
  registrarDTO: <K extends keyof CamposDTOs>(tipo: K, dto: CamposDTOs[K]) => void;
};

export const CamposContext = createContext<CamposContextValue | undefined>(undefined);

export function CamposProvider({ children }: { children: ReactNode }) {
  const [ultimosDTOs, setUltimosDTOs] = useState<Partial<CamposDTOs>>({});

  const [campos, setCampos] = useState<Campo[]>([...camposDemonstracao]);
  const sequencia = useRef(0);

  function iniciarCampos(vazio: boolean) {
    setCampos(vazio ? [] : [...camposDemonstracao]);
  }

  function guardarCampo(dto: CriarCampoDTO, campoId?: string) {
    const id = campoId ?? `campo-local-${++sequencia.current}`;
    const valores = { nome: dto.nome, localidade: dto.localizacao, area: dto.areaHectares };
    if (campoId) {
      registrarDTO('editar', { ...dto, campoId });
      setCampos(atuais => atuais.map(campo => campo.id === campoId ? { ...campo, ...valores } : campo));
    } else {
      registrarDTO('criar', dto);
      setCampos(atuais => [...atuais, { id, ...valores, parcelas: 0, alerta: false }]);
    }
    return id;
  }

  function eliminarCampo(campoId: string) {
    registrarDTO('eliminar', { campoId });
    setCampos(atuais => atuais.filter(campo => campo.id !== campoId));
  }

  function registrarDTO<K extends keyof CamposDTOs>(tipo: K, dto: CamposDTOs[K]) {
    registarDTONaConsola('Campos', tipo, dto);
    setUltimosDTOs(atual => ({ ...atual, [tipo]: dto }));
  }

  return <CamposContext.Provider value={{ ultimosDTOs, registrarDTO, campos, iniciarCampos, guardarCampo, eliminarCampo }}>{children}</CamposContext.Provider>;
}
