import { useNavegacao } from '../../navegacao/NavegacaoContext';
import { LinearGradient } from 'expo-linear-gradient';
import { ImageBackground, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppText } from '../../components/AppText';
import { Button } from '../../components/Button';
import { colors } from '../../theme';
import { photos } from '../assets/photos';
import { AcessoScreen } from '../components/AcessoScreen';
import { Icon } from '../components/Icon';

export function BoasVindasScreen() {
  const navegacao = useNavegacao();
  return <AcessoScreen><ImageBackground source={photos.welcome} style={s.hero} imageStyle={s.heroImage}>
    <LinearGradient colors={['rgba(30,77,43,0.15)', 'rgba(30,77,43,0.92)']} style={s.overlay}>
      <SafeAreaView edges={['top']} style={s.brand}>
        <View style={s.logo}><Icon name="brand" /></View>
        <AppText style={s.brandName} color="white">CampoVivo</AppText>
        <AppText color="#D9E9DA">Campos, parcelas e equipa no mesmo sítio.</AppText>
      </SafeAreaView>
    </LinearGradient>
  </ImageBackground>
    <AppText variant="subtitle">Acompanhe as suas culturas em tempo real</AppText>
    {['Mapa das parcelas e sensores de cada campo', 'Tarefas atribuídas aos operadores com QR', 'Várias empresas, cada uma com a sua equipa'].map(text => <View key={text} style={s.inline}><Icon name="circleCheck" /><AppText style={s.grow}>{text}</AppText></View>)}
    <Button label="Entrar" icon={<Icon name="arrow" />} onPress={() => navegacao.abrir({ nome: 'entrar' })} />
    <Button label="Criar conta empresarial" variant="outline" icon={<Icon name="buildingGreen" />} onPress={() => navegacao.abrir({ nome: 'dadosPessoais' })} />
    <AppText variant="caption" color={colors.secondary} style={s.center}>Operadores entram com as credenciais criadas pelo agricultor.</AppText>
  </AcessoScreen>;
}
const s = StyleSheet.create({
  grow: { flex: 1, minWidth: 0 },
  inline: { flexDirection: 'row', gap: 12, alignItems: 'center' },
  center: { textAlign: 'center' },
  hero: { height: 470, marginHorizontal: -20, marginTop: -20, overflow: 'hidden', borderBottomLeftRadius: 28, borderBottomRightRadius: 28 },
  heroImage: { borderBottomLeftRadius: 28, borderBottomRightRadius: 28 },
  overlay: { flex: 1, justifyContent: 'flex-end' },
  brand: { padding: 24, gap: 10 },
  logo: { backgroundColor: 'white', borderRadius: 16, height: 56, width: 56, alignItems: 'center', justifyContent: 'center' },
  brandName: { fontFamily: 'InterBold', fontSize: 30, lineHeight: 36 }
});
