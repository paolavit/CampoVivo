# CampoVivo

Aplicativo React Native com Expo e TypeScript. Inclui uma galeria de componentes e as prévias de Acesso, Agricultor (Campos e mapa; Parcelas e plantações; Tarefas, Equipa e Conta), Operador (ecrãs 21 a 25b) e Administrador (ecrãs 26 a 29) da primeira Sprint.

## Plano

1. Centralizar a paleta, a tipografia Inter, a grelha de 4 px, os raios e as áreas de toque em `src/theme.ts`.
2. Criar componentes reutilizáveis de texto, botão, campo, cartão, mensagem e etiqueta de estado em `src/components`.
3. Conferir as variantes e os estados na galeria. Os botões ativos criam um objeto local com o rótulo e a variante. Os campos usam estado local e o NIF demonstra o estado de erro.
4. Montar as telas de Acesso com os mesmos componentes e Context para os DTOs submetidos em memória.

A galeria usa `useState` e `useEffect`. Os exemplos ficam em memória durante a execução.

## Navegação do Agricultor

O app abre em **Boas-vindas**. Escolha **Entrar** para o fluxo principal com os campos de demonstração ou **Criar conta empresarial** para o registo e a criação do primeiro campo. As telas e os modais são ligados em `src/navegacao/FluxosAgricultor.tsx`. Os módulos de Operador, Administrador e a galeria continuam no código como prévias isoladas.

## Sprint 1 — Acesso

As oito telas/estados de Acesso estão em `src/acesso/screens/`, com um componente de tela por arquivo e o erro de login como variante de `EntrarScreen`.

Os formulários usam `useState`, validam os dados e registram DTOs tipados em memória usando `useContext`. O reenvio de email usa `useEffect` para o temporizador com limpeza. Os formulários de dados pessoais e empresa geram DTOs distintos e avançam após cada validação. Os fluxos são executados com estado em memória.

Inspecione `ultimosDTOs` no estado de `AcessoProvider` pelo React DevTools. A submissão registra o DTO sem apresentar avisos técnicos. Nenhuma senha é impressa no console. As telas de confirmação exibem os dados da submissão local.

Consulte [REGRAS_DESENVOLVIMENTO.md](./REGRAS_DESENVOLVIMENTO.md) para as regras da Sprint, exemplos dos hooks, contratos e checklist das próximas telas.

## Sprint 1 — Agricultor · Tarefas, Equipa e Conta

Os nove estados do Figma estão em oito telas em `src/agricultor/screens/`: Tarefas, Criar tarefa, Tarefa atribuída, Equipa, Registar operador, Operador registado, Notificações e Perfil. A seleção de parcela é a variante `<CriarTarefaScreen selecionarParcela />`, inicialmente preenchida e com seletor aberto.

Os formulários normais começam com os textos vazios. Seletores funcionam dentro da tela; confirmar aplica a escolha, cancelar preserva o valor anterior. Tarefas permite filtrar por estado; Equipa permite pesquisar por nome/email e selecionar um operador. Notificações permite filtrar e marcar como lidas, atualizando também o contador de Perfil em memória. A data de referência das fixtures é 11/10/2026.

`AgricultorProvider` guarda `ultimosDTOs` (`criacaoTarefa`, `registoOperador`, `leituraNotificacoes`) e `notificacoes`. Inspecione esse estado no React DevTools, sem imprimir senhas. Submissões válidas abrem a confirmação e acrescentam a tarefa ou o operador à lista em memória. Recarregar o app reinicia todos os dados.

Terminar sessão volta a Boas-vindas. Os botões de edição do perfil aguardam as respectivas telas. A conferência dos formulários de edição em outros fluxos está registrada em [PENDENCIAS.md](./PENDENCIAS.md).

O módulo segue as mesmas pastas por responsabilidade de Acesso, com contratos independentes e sem dependência dos componentes internos de Acesso. Os ícones vetoriais de Agricultor estão em `src/agricultor/assets/icons.ts` e são renderizados com `react-native-svg`, já instalado.

## Organização do módulo

`src/acesso/` agrupa a funcionalidade de Acesso por responsabilidade:

- `screens/`: composição das telas, estado dos formulários e submissões.
- `dtos/`: um contrato por arquivo; `types/`: tipos auxiliares e o mapa de DTOs do Context.
- `validators/`: funções puras de validação, sem React ou dependência das telas.
- `components/`: componentes específicos de Acesso, com propriedades e estilos locais.
- `context/`: Provider e armazenamento em memória; `hooks/`: consumo do Context e contador de reenvio.
- `constants/`: dados demonstrativos; `assets/`: referências às fotografias e catálogo gerado dos ícones.

Os componentes genéricos permanecem em `src/components/`, o tema em `src/theme.ts` e os arquivos originais das imagens em `src/assets/acesso/`. Os imports são diretos, sem arquivos agregadores. Não há camada de serviços ou repositórios nesta Sprint.

## Sprint 1 — Agricultor · Campos e mapa

A tela Os seus campos abre a lista ou o estado vazio. Adicionar campo abre o formulário em branco.

O módulo está em `src/agricultor/campos/`. Listas, mapas e indicadores usam dados locais fictícios. Guardar um campo, confirmar coordenadas ou confirmar a eliminação registra o DTO em `ultimosDTOs` do `CamposProvider`, inspecionável no React DevTools. Os painéis de coordenadas e eliminação abrem sobre o formulário de campo.

Os assets do Figma ficam em `src/assets/campos/`. Execute `node scripts/prepare-campos-assets.cjs` após alterar os SVGs originais.

## Sprint 1 — Agricultor · Parcelas e plantações

O detalhe do campo abre Parcelas. A confirmação de eliminação e o QR abrem sobre a página de origem.

O módulo está em `src/agricultor/parcelas/`. Os formulários e confirmações registram o último DTO válido por ação em `ParcelasProvider.ultimosDTOs`, inspecionável no React DevTools. O QR, as leituras e o histórico são ilustrativos. Abra P04 para testar a criação numa parcela livre.

Os assets de Parcelas ficam em `src/assets/parcelas/`. Execute `node scripts/prepare-parcelas-assets.cjs` após alterar os SVGs originais.

## Sprint 1 — Operador e Administrador

Os ecrãs do Operador (21 a 25b) estão em `src/operador/` e os do Administrador (26 a 29) em `src/administrador/`, com as mesmas pastas e padrões de `src/agricultor/`. Reutilizam os componentes, o validador de datas (`dataParaISO`) e o normalizador de pesquisa do Agricultor; os componentes partilhados só ganharam props opcionais, sem mudar o comportamento do Agricultor.

**Consola.** Estes dois perfis têm exceções às regras gerais (ver [REGRAS_DESENVOLVIMENTO.md](./REGRAS_DESENVOLVIMENTO.md#exceções-operador-e-administrador)): só são impressos com `console.log` os DTOs com dados (formulários submetidos, código de parcela lido ou introduzido, alertas lidos e filtros aplicados), com as palavras-passe mascaradas, e os pedidos que seriam feitos ao backend. Toques, texto escrito e botões sem ação não escrevem nada.

```
[Operador] DTO "leituraQr": { operadorId: 'joao', parcelaId: 'P01', conteudo: 'P01' }
[Operador][22 · Ler QR] Pedido simulado GET /parcelas/P01?operadorId=joao
```

Não há `fetch` nem backend: os pedidos só descrevem o que seria enviado. Seguem as boas práticas combinadas: um GET ao abrir cada ecrã; separadores e pesquisa por texto filtram no cliente, sem pedidos; filtros com "Aplicar" (ou ao confirmar um seletor) fazem um GET com query params; submissões fazem POST/PATCH com o DTO já validado; marcar alertas como lidos é um PATCH com atualização otimista; nunca um pedido por item.

**Contexts.** `OperadorProvider` guarda os últimos DTOs (`conclusaoTarefa`, `observacaoTarefa`, `leituraAlertas`, `leituraQr`) e as notificações; os contadores dos ecrãs 21, 25 e 25b derivam desse estado. `AdministradorProvider` guarda o DTO dos filtros aplicados (`filtro`) e a empresa selecionada. Ambos expõem `registarPedido`; o hook `usePedidos` de cada módulo faz o GET inicial de cada ecrã.

**Formulários.** Os ecrãs 24 e 24b começam vazios; `<ObservacaoScreen demonstrarPreenchido />` e `<ConcluirTarefaScreen demonstrarPreenchido />` mostram o estado do Figma. A data de colheita rejeita dias impossíveis (31/02), trata anos bissextos e segue no DTO como `YYYY-MM-DD` (ou `null`).

**Câmara (ecrã 22).** `LerCodigoQrScreen` usa `CameraView` do `expo-camera` só para códigos QR, com `useCameraPermissions`. O estado 22a pede a permissão real; a recusa mostra "Permitir acesso à câmara" e a recusa definitiva mostra "Abrir definições". Um código `campovivo:parcela:P01` (P01 a P04) abre o estado 22b com os dados da parcela lida; qualquer outro conteúdo abre o 22c. As leituras ficam bloqueadas até "Ler outro código" ou "Tentar novamente", e a lanterna usa `enableTorch`. A prop `estado` de `LerCodigoQrScreen` define o estado inicial das pré-visualizações. Para testar no telemóvel, gere um QR com o texto `campovivo:parcela:P03` (por exemplo, num gerador de QR offline) e aponte a câmara com o Expo Go. O texto de permissão está configurado no plugin `expo-camera` do `app.json`; o Expo Go usa o seu próprio texto, e o do `app.json` só se aplica a builds próprias.

**Código manual (ecrã 22).** Sem câmara, toque em "Código manual": o campo vem preenchido com `P01` para testes (aceita `P01` a `P04`). "Confirmar código" mostra a parcela como numa leitura.

**Filtros do Administrador.** O botão de filtros da pesquisa abre filtros reais: localidade com "Aplicar filtros" (26), âmbito por empresa (28) e empresa e tipo (27).

## Executar

```sh
npm install
npm start
```

Abra o projeto no Expo Go compatível com o SDK 54. Para um emulador Android já configurado, use `npm run android`.

Execute `npm run typecheck` para verificar os tipos.

Execute `node scripts/check-access-validation.cjs`, `node scripts/check-campos-validation.cjs` e `node scripts/check-parcelas-validation.cjs` para conferir os cenários válidos e inválidos dos formulários desses fluxos.

Execute `node scripts/check-agricultor-validation.cjs` para conferir datas/horas, âmbitos, vínculos de empresa e confirmação da senha do operador.

Execute `node scripts/check-agricultor-interactions.cjs` para verificar os eventos reais de submissão, os DTOs em memória, seletores, pesquisa, filtros e leitura de notificações. O script usa um adaptador de hooks nos testes de eventos e também renderiza as nove composições com React/React Native Web reais; não substitui a conferência visual e de teclado em um dispositivo.

Execute `node scripts/check-operador-validation.cjs` e `node scripts/check-administrador-validation.cjs` para as validações e os filtros desses perfis, `node scripts/check-registo-consola.cjs` para o formato da consola e o mascaramento das palavras-passe, e `node scripts/check-perfis-interactions.cjs` para os DTOs e pedidos dos ecrãs 21 a 29 (inclui a renderização com React Native Web).

Para verificar o bundle web, use `npx expo export --platform web`.
