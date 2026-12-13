import { useNavegacao } from '../../../navegacao/NavegacaoContext';
import { useState } from 'react';
import { StyleSheet } from 'react-native';
import { AppText } from '../../../components/AppText';
import { Button } from '../../../components/Button';
import { Card } from '../../../components/Card';
import { Notice } from '../../../components/Notice';
import { TextField } from '../../../components/TextField';
import { colors, space } from '../../../theme';
import { CamposScreen } from '../../campos/components/CamposScreen';
import { SeletorParcela } from '../components/ControlesParcela';
import { ParcelaIcon } from '../components/ParcelaIcon';
import { useCampos } from '../../campos/hooks/useCampos';
import { hectares, p04, quintaDaVeiga } from '../constants/demonstracao';
import { useParcelas } from '../hooks/useParcelas';
import { validarParcela, type ErrosParcela, type FormularioParcela } from '../validators/validarParcela';

export function EditarParcelaScreen({ criar = false, campoId = quintaDaVeiga.id, parcelaId = p04.id }: { criar?: boolean; campoId?: string; parcelaId?: string }) {
  const navegacao = useNavegacao();
  const { campos } = useCampos();
  const { parcelasLocais, guardarParcela } = useParcelas();
  const campo = campos.find(item => item.id === campoId) ?? quintaDaVeiga;
  const parcela = criar ? undefined : parcelasLocais.find(item => item.id === parcelaId);
  const [form, setForm] = useState<FormularioParcela>({
    campoId, nome: parcela?.nome ?? '', areaHectares: parcela ? String(parcela.area).replace('.', ',') : '',
    localizacaoLimites: parcela?.localizacaoLimites ?? '',
  });
  const [erros, setErros] = useState<ErrosParcela>({});
  const outrasParcelas = parcelasLocais.filter(item => item.campoId === campoId && !item.eliminada && item.id !== parcela?.id);
  const areaOcupada = outrasParcelas.reduce((soma, parcela) => soma + parcela.area, 0);
  const areaDisponivel = Number((campo.area - areaOcupada).toFixed(4));

  function alterar(chave: keyof FormularioParcela, valor: string) {
    setForm(atual => ({ ...atual, [chave]: valor }));
    setErros(atuais => ({ ...atuais, [chave]: undefined }));
  }

  function guardar() {
    const resultado = validarParcela(form, campoId, areaDisponivel);
    if ('erros' in resultado) {
      setErros(resultado.erros);
      return;
    }

    setErros({});
    const id = guardarParcela(resultado.dto, parcela?.id);
    if (criar) navegacao.substituir({ nome: 'parcelaCriada', campoId, parcelaId: id });
    else navegacao.voltar();
  }

  return (
    <CamposScreen title={criar ? 'Nova parcela' : 'Editar parcela'} subtitle={criar ? 'Dados da nova parcela' : 'Mesmo formulário para criar uma nova parcela'} detalhe>
      <SeletorParcela label="Campo" valor={form.campoId} opcoes={[{ valor: campoId, label: campo.nome }]} selecionar={valor => alterar('campoId', valor)} erro={erros.campoId} />
      <TextField label="Nome da parcela" value={form.nome} onChangeText={valor => alterar('nome', valor)} error={erros.nome} />
      <TextField label="Área (ha)" value={form.areaHectares} onChangeText={valor => alterar('areaHectares', valor)} error={erros.areaHectares} keyboardType="decimal-pad" />
      {criar && <AppText variant="caption" color={colors.secondary}>Área disponível: {hectares(areaDisponivel)}</AppText>}
      <TextField label="Localização / limites" value={form.localizacaoLimites} onChangeText={valor => alterar('localizacaoLimites', valor)} trailing={<ParcelaIcon name="pino" />} />
      <Button label="Definir limites no mapa" variant="outline" icon={<ParcelaIcon name="limites" />} />
      <Notice tone="info" textVariant="caption" icon={<ParcelaIcon name="info" />}>O código QR é gerado ao guardar uma nova parcela.</Notice>
      <Card style={styles.card}>
        <AppText variant="action">Uma parcela, uma plantação</AppText>
        <AppText variant="caption" color={colors.secondary}>Só pode existir uma plantação ativa por parcela. Associe o cultivo depois de criar a parcela.</AppText>
      </Card>
      {parcela && !parcela.plantacaoId && <Notice tone="success" textVariant="caption" icon={<ParcelaIcon name="info" />}>A parcela não tem plantação ativa. Pode associar um cultivo após guardar.</Notice>}
      <Button label="Guardar parcela" onPress={guardar} icon={<ParcelaIcon name="guardar" />} />
    </CamposScreen>
  );
}

const styles = StyleSheet.create({ card: { gap: space.md, padding: space.lg, borderRadius: 20 } });
