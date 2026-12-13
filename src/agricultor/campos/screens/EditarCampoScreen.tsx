import { useNavegacao } from '../../../navegacao/NavegacaoContext';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '../../../components/AppText';
import { Button } from '../../../components/Button';
import { Card } from '../../../components/Card';
import { Notice } from '../../../components/Notice';
import { TextField } from '../../../components/TextField';
import { colors, space } from '../../../theme';
import { CampoIcon } from '../components/CampoIcon';
import { CamposScreen } from '../components/CamposScreen';
import { CoordenadasCampo } from '../components/CoordenadasCampo';
import { PainelCampo } from '../components/PainelCampo';
import { empresaDemonstracao, quintaDaVeiga } from '../constants/demonstracao';
import type { Coordenada } from '../dtos/ConfirmarCoordenadasDTO';
import { useCampos } from '../hooks/useCampos';
import { validarCampo, type CampoFormulario, type ErrosCampo } from '../validators/validarCampo';

type Previa = 'editar' | 'criar' | 'coordenadas' | 'eliminar';
const vazio = { nome: '', localizacao: '', areaHectares: '' };
const preenchido = { nome: quintaDaVeiga.nome, localizacao: 'Bragança, Portugal', areaHectares: '12,4' };

export function EditarCampoScreen({ previa = 'editar', campoId }: { previa?: Previa; campoId?: string }) {
  const navegacao = useNavegacao();
  const criar = previa === 'criar';
  const [coordenadas, setCoordenadas] = useState<Coordenada[]>();
  const { campos, guardarCampo, eliminarCampo, registrarDTO } = useCampos();
  const campo = campos.find(item => item.id === campoId) ?? quintaDaVeiga;
  const [formulario, setFormulario] = useState<CampoFormulario>(criar ? vazio : campo === quintaDaVeiga
    ? preenchido
    : { nome: campo.nome, localizacao: campo.localidade, areaHectares: String(campo.area) });
  const [erros, setErros] = useState<ErrosCampo>({});
  const [painel, setPainel] = useState<'eliminar' | 'coordenadas' | undefined>(
    previa === 'eliminar' || previa === 'coordenadas' ? previa : undefined,
  );

  function alterar(campo: keyof CampoFormulario, texto: string) {
    setFormulario(atual => ({ ...atual, [campo]: texto }));
    setErros(atuais => ({ ...atuais, [campo]: undefined }));
  }

  function guardar() {
    const resultado = validarCampo(formulario);
    if ('erros' in resultado) {
      setErros(resultado.erros);
      return;
    }

    setErros({});
    const id = guardarCampo(resultado.dto, criar ? undefined : campo.id);
    if (coordenadas) registrarDTO('coordenadas', { campoId: id, pontos: coordenadas });
    navegacao.concluirEdicaoCampo(id);
  }

  function fecharPainel() {
    setPainel(undefined);
  }

  return (
    <>
      <CamposScreen title={criar ? 'Adicionar campo' : 'Editar campo'} subtitle={criar ? 'Dados do novo campo' : 'Mesmo formulário para criar um novo campo'} detalhe onOpcoes={criar ? undefined : () => setPainel('eliminar')}>
        <Notice tone="success" icon={<CampoIcon name="info" />}>Empresa: {empresaDemonstracao} · {criar ? 'Novo campo' : 'Dados do campo selecionado'}</Notice>
        <TextField label="Nome do campo" value={formulario.nome} error={erros.nome} onChangeText={texto => alterar('nome', texto)} />
        <TextField label="Localização" value={formulario.localizacao} error={erros.localizacao} onChangeText={texto => alterar('localizacao', texto)} trailing={<CampoIcon name="pinoCampo" />} />
        <Button label="Adicionar coordenadas" onPress={() => setPainel('coordenadas')} icon={<CampoIcon name="adicionarClaro" />} />
        <View style={styles.fieldGroup}>
          <TextField label="Área total (ha)" value={formulario.areaHectares} error={erros.areaHectares} keyboardType="decimal-pad" onChangeText={texto => alterar('areaHectares', texto)} />
          <AppText variant="caption" color={colors.secondary}>A área das parcelas não deve exceder a área do campo.</AppText>
        </View>
        {!criar && (
          <Card style={styles.location}>
            <View style={styles.row}><CampoIcon name="localizacao" /><AppText variant="action">Localização definida</AppText></View>
            <AppText color={colors.secondary}>Rua da Veiga · 5300 Bragança</AppText>
            <Button label="Ajustar localização no mapa" onPress={() => setPainel('coordenadas')} variant="outline" />
          </Card>
        )}
        <Button label={criar ? 'Guardar campo' : 'Guardar alterações'} icon={<CampoIcon name="guardar" />} onPress={guardar} />
        {!criar && (
          <>
            <Button label="Eliminar campo" variant="danger" icon={<CampoIcon name="eliminar" />} onPress={() => setPainel('eliminar')} />
            <AppText variant="caption" color={colors.secondary}>A eliminação pede confirmação antes de remover o campo e os dados associados.</AppText>
          </>
        )}
      </CamposScreen>
      {painel === 'coordenadas' && <CoordenadasCampo iniciais={coordenadas} confirmarPontos={setCoordenadas} fechar={fecharPainel} />}
      {painel === 'eliminar' && (
        <PainelCampo title="Eliminar campo?" fechar={fecharPainel}>
          <AppText>Vai eliminar “{campo.nome}” e as suas {campo.parcelas} parcelas. Esta ação não pode ser desfeita.</AppText>
          <Notice tone="danger" textVariant="caption" icon={<CampoIcon name="perigo" />}>O campo deixará de aparecer nas listas da sessão atual.</Notice>
          <Button label="Eliminar campo" variant="danger" icon={<CampoIcon name="eliminar" />} onPress={() => { eliminarCampo(campo.id); fecharPainel(); navegacao.abrirAba('campos'); }} />
          <Button label="Cancelar" variant="outline" onPress={fecharPainel} />
        </PainelCampo>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  fieldGroup: { gap: space.xs },
  location: { borderRadius: 20, gap: space.md },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
});
