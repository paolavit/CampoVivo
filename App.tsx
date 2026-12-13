import { useEffect, useState } from 'react';
import { loadAsync } from 'expo-font';
import { Inter_400Regular } from '@expo-google-fonts/inter/400Regular';
import { Inter_500Medium } from '@expo-google-fonts/inter/500Medium';
import { Inter_600SemiBold } from '@expo-google-fonts/inter/600SemiBold';
import { Inter_700Bold } from '@expo-google-fonts/inter/700Bold';
import { ActivityIndicator, StatusBar, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { FluxosAgricultor } from './src/navegacao/FluxosAgricultor';
import { colors, space } from './src/theme';
import { AcessoProvider } from './src/acesso/context/AcessoContext';
import { CamposProvider } from './src/agricultor/campos/context/CamposContext';
import { AgricultorProvider } from './src/agricultor/context/AgricultorContext';
import { ParcelasProvider } from './src/agricultor/parcelas/context/ParcelasContext';

const fonts = {
  InterRegular: Inter_400Regular,
  InterMedium: Inter_500Medium,
  InterSemibold: Inter_600SemiBold,
  InterBold: Inter_700Bold,
};

export default function App() {
  const [fontStatus, setFontStatus] = useState<'loading' | 'ready' | 'error'>('loading');

  useEffect(() => {
    let active = true;

    loadAsync(fonts).then(
      () => { if (active) setFontStatus('ready'); },
      () => { if (active) setFontStatus('error'); },
    );

    return () => { active = false; };
  }, []);

  return (
    <SafeAreaProvider>
      <StatusBar barStyle="dark-content" />
      <View style={styles.screen}>
        {fontStatus === 'ready' ? (
          <AcessoProvider>
            <CamposProvider>
              <ParcelasProvider>
                <AgricultorProvider>
                  <FluxosAgricultor />
                </AgricultorProvider>
              </ParcelasProvider>
            </CamposProvider>
          </AcessoProvider>
        ) : (
          <View style={styles.loading}>
            {fontStatus === 'error'
              ? <Text style={styles.error}>Não foi possível carregar a tipografia.</Text>
              : <ActivityIndicator color={colors.primaryDark} accessibilityLabel="A carregar" />}
          </View>
        )}
      </View>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: space.screen },
  error: { color: colors.dangerText },
});
