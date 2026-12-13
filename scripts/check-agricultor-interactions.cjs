// Testes de eventos dos componentes reais. O pequeno adaptador de hooks não
// substitui a conferência visual no navegador/dispositivo; evita novas bibliotecas.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');
const React = require('react');
let rendering;
const contexts = new Map();
const react = {
  ...React,
  useState(initial) {
    const owner = rendering;
    const index = owner.index++;
    if (!(index in owner.slots)) owner.slots[index] = typeof initial === 'function' ? initial() : initial;
    return [owner.slots[index], value => {
      owner.slots[index] = typeof value === 'function' ? value(owner.slots[index]) : value;
    }];
  },
  useContext: context => contexts.get(context),
};
const native = new Proxy({
  StyleSheet: { create: styles => styles, absoluteFill: {} }, Platform: { OS: 'web' },
}, { get: (target, key) => target[key] || key });
let reactRuntime = react;
let nativeRuntime = native;
let safeAreaRuntime = { SafeAreaView: 'SafeAreaView', useSafeAreaInsets: () => ({ bottom: 0 }) };
let svgRuntime = { __esModule: true, default: 'Svg', Path: 'Path' };
const cache = new Map();
function load(filename) {
  filename = path.resolve(filename);
  if (cache.has(filename)) return cache.get(filename);
  const exports = {};
  cache.set(filename, exports);
  const compiled = ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true },
  }).outputText;
  vm.runInNewContext(compiled, {
    exports,
    require: name => {
      if (name === 'react') return reactRuntime;
      if (name === 'react-native') return nativeRuntime;
      if (name === 'react-native-safe-area-context') return safeAreaRuntime;
      if (name === 'react-native-svg') return svgRuntime;
      if (!name.startsWith('.')) return require(name);
      const resolved = path.resolve(path.dirname(filename), name);
      return load(['.ts', '.tsx'].map(ext => resolved + ext).find(candidate => fs.existsSync(candidate)));
    },
  }, { filename });
  return exports;
}
function component(fn, props = {}) {
  const owner = { slots: [], index: 0, render() {
    owner.index = 0;
    rendering = owner;
    return fn(props);
  } };
  return owner;
}
function nodes(tree, predicate) {
  if (Array.isArray(tree)) return tree.flatMap(child => nodes(child, predicate));
  if (!tree || typeof tree !== 'object' || !tree.props) return [];
  return [...(predicate(tree) ? [tree] : []), ...nodes(tree.props.children, predicate)];
}
function find(tree, name, prop, value) {
  const node = nodes(tree, n => n.type?.name === name && n.props[prop] === value)[0];
  assert.ok(node, `Componente esperado: ${name} ${prop}=${value}`);
  return node.props;
}
const root = path.join(__dirname, '../src/agricultor');
const { AgricultorProvider, AgricultorContext } = load(path.join(root, 'context/AgricultorContext.tsx'));
const provider = component(AgricultorProvider, { children: null });
function context() {
  const value = provider.render().props.value;
  contexts.set(AgricultorContext, value);
  return value;
}
function render(screen) { context(); return screen.render(); }
context();
const { NavegacaoContext } = load(path.join(root, '../navegacao/NavegacaoContext.tsx'));
const rotas = [];
contexts.set(NavegacaoContext, { abrir: rota => rotas.push(rota.nome), substituir: rota => rotas.push(rota.nome) });
const { empresa, tarefaDemonstracao } = load(path.join(root, 'constants/demonstracao.ts'));
const { CriarTarefaScreen } = load(path.join(root, 'screens/CriarTarefaScreen.tsx'));
const tarefa = component(CriarTarefaScreen);
function changeTask(label, value) { find(render(tarefa), 'TextField', 'label', label).onChangeText(value); }
function selectTask(label, value) {
  find(render(tarefa), 'CampoSelecao', 'label', label).onPress();
  find(render(tarefa), 'SeletorModal', 'title', `Selecionar ${label === 'Campo' ? 'campo' : label === 'Parcela associada' ? 'parcela' : label === 'Plantação associada' ? 'plantação' : 'prioridade'}`).onConfirm(value);
}
find(render(tarefa), 'Button', 'label', 'Atribuir tarefa').onPress();
assert.equal(context().ultimosDTOs.criacaoTarefa, undefined);
assert.ok(find(render(tarefa), 'TextField', 'label', 'Título da tarefa').error);
changeTask('Título da tarefa', ' Rega de teste ');
changeTask('Prazo', '29/02/2024'); changeTask('Hora', ' 16:00 '); changeTask('Instruções', '  Verificar rega.  ');
selectTask('Campo', 'quinta-veiga'); selectTask('Parcela associada', 'p01');
find(render(tarefa), 'PessoaCard', 'nome', 'João Martins').onPress();
find(render(tarefa), 'Button', 'label', 'Atribuir tarefa').onPress();
let dto = context().ultimosDTOs.criacaoTarefa;
assert.equal(rotas.at(-1), 'tarefaAtribuida');
assert.equal(dto.titulo, 'Rega de teste'); assert.equal(dto.instrucoes, 'Verificar rega.');
assert.equal(dto.data, '2024-02-29'); assert.equal(dto.hora, '16:00'); assert.equal(dto.empresaId, empresa.id);
assert.equal(dto.ambito, 'parcela'); assert.equal(dto.parcelaId, 'p01'); assert.ok(!('plantacaoId' in dto));
changeTask('Título da tarefa', '');
find(render(tarefa), 'Button', 'label', 'Atribuir tarefa').onPress();
assert.equal(context().ultimosDTOs.criacaoTarefa, dto);
changeTask('Título da tarefa', 'Rega do campo');
find(render(tarefa), 'Filtros', 'label', 'Âmbito da tarefa').onChange('campo');
find(render(tarefa), 'Button', 'label', 'Atribuir tarefa').onPress();
dto = context().ultimosDTOs.criacaoTarefa;
assert.equal(dto.ambito, 'campo'); assert.ok(!('parcelaId' in dto)); assert.ok(!('plantacaoId' in dto));
find(render(tarefa), 'Filtros', 'label', 'Âmbito da tarefa').onChange('plantacao');
selectTask('Parcela associada', 'p01'); selectTask('Plantação associada', 'batatas-p01');
find(render(tarefa), 'Button', 'label', 'Atribuir tarefa').onPress();
assert.equal(context().ultimosDTOs.criacaoTarefa.plantacaoId, 'batatas-p01');
selectTask('Parcela associada', 'p02');
assert.equal(find(render(tarefa), 'CampoSelecao', 'label', 'Plantação associada').valor, undefined);
selectTask('Campo', 'horta-ribeiro');
assert.equal(find(render(tarefa), 'CampoSelecao', 'label', 'Parcela associada').valor, undefined);
assert.equal(find(render(tarefa), 'CampoSelecao', 'label', 'Plantação associada').valor, undefined);

const variante = component(CriarTarefaScreen, { selecionarParcela: true });
let modal = find(render(variante), 'SeletorModal', 'title', 'Selecionar parcela');
assert.equal(modal.valor, 'p01'); modal.onClose();
assert.equal(nodes(render(variante), n => n.type?.name === 'SeletorModal').length, 0);
assert.equal(find(render(variante), 'TextField', 'label', 'Título da tarefa').value, tarefaDemonstracao.titulo);
assert.equal(find(render(variante), 'CampoSelecao', 'label', 'Parcela associada').valor, 'P01 · Batatas');

const { SeletorModal } = load(path.join(root, 'components/SeletorModal.tsx'));
let confirmado; let fechado = false;
const seletor = component(SeletorModal, { title: 'Selecionar parcela', valor: 'p01', opcoes: [{ value: 'p01', label: 'P01' }, { value: 'p02', label: 'P02' }], onConfirm: valor => { confirmado = valor; }, onClose: () => { fechado = true; } });
nodes(seletor.render(), n => n.props.accessibilityRole === 'radio')[1].props.onPress();
assert.equal(confirmado, undefined);
nodes(seletor.render(), n => n.props.accessibilityLabel === 'Fechar seleção')[0].props.onPress();
assert.ok(fechado); assert.equal(confirmado, undefined);
find(seletor.render(), 'Button', 'label', 'Confirmar parcela').onPress();
assert.equal(confirmado, 'p02');

const { RegistarOperadorScreen } = load(path.join(root, 'screens/RegistarOperadorScreen.tsx'));
const registo = component(RegistarOperadorScreen);
find(render(registo), 'Button', 'label', 'Registar operador').onPress();
assert.equal(context().ultimosDTOs.registoOperador, undefined);
for (const [label, value] of [['Nome completo', ' Sofia Teste '], ['Email', ' sofia@example.com '], ['Telemóvel', ' +351 914 567 890 ']]) find(render(registo), 'TextField', 'label', label).onChangeText(value);
// A senha é verificada em memória e nunca impressa.
const senhaTeste = ' SenhaTeste123 ';
for (const label of ['Palavra-passe inicial', 'Confirmar palavra-passe']) find(render(registo), 'PasswordField', 'label', label).onChangeText(senhaTeste);
find(render(registo), 'Button', 'label', 'Registar operador').onPress();
const registado = context().ultimosDTOs.registoOperador;
assert.equal(registado.nomeCompleto, 'Sofia Teste'); assert.equal(registado.email, 'sofia@example.com');
assert.equal(rotas.at(-1), 'operadorRegistado');
assert.ok(context().operadores.some(operador => operador.email === registado.email));
assert.equal(registado.perfil, 'operador'); assert.equal(registado.palavraPasseInicial === senhaTeste, true);
assert.ok(!('confirmarPalavraPasse' in registado));
find(render(registo), 'PasswordField', 'label', 'Confirmar palavra-passe').onChangeText('diferente');
find(render(registo), 'Button', 'label', 'Registar operador').onPress();
assert.equal(context().ultimosDTOs.registoOperador, registado);

const { EquipaScreen } = load(path.join(root, 'screens/EquipaScreen.tsx'));
const equipa = component(EquipaScreen);
find(render(equipa), 'TextField', 'label', 'Pesquisar operador').onChangeText('MARIA@');
assert.equal(nodes(render(equipa), n => n.type?.name === 'PessoaCard').length, 1);
find(render(equipa), 'PessoaCard', 'nome', 'Maria Lopes').onPress();
assert.equal(find(render(equipa), 'Dado', 'label', 'Email').valor, 'maria@veigaverde.pt');
find(render(equipa), 'Button', 'label', 'Registar operador').onPress();
assert.equal(rotas.at(-1), 'registarOperador');

const { TarefasScreen } = load(path.join(root, 'screens/TarefasScreen.tsx'));
const lista = component(TarefasScreen);
assert.equal(nodes(render(lista), n => n.type?.name === 'TarefaCard').length, 6);
find(render(lista), 'Button', 'label', 'Nova tarefa').onPress();
assert.equal(rotas.at(-1), 'criarTarefa');
find(render(lista), 'Filtros', 'label', 'Estado das tarefas').onChange('emCurso');
assert.equal(nodes(render(lista), n => n.type?.name === 'TarefaCard').length, 1);
find(render(lista), 'Filtros', 'label', 'Estado das tarefas').onChange('concluida');
assert.equal(nodes(render(lista), n => n.type?.name === 'TarefaCard').length, 8);

const { NotificacoesScreen } = load(path.join(root, 'screens/NotificacoesScreen.tsx'));
const notificacoes = component(NotificacoesScreen);
find(render(notificacoes), 'Filtros', 'label', 'Filtrar notificações').onChange('naoLidas');
assert.equal(nodes(render(notificacoes), n => n.type?.name === 'NotificacaoCard').length, 2);
context().marcarComoLidas();
assert.equal(nodes(render(notificacoes), n => n.type?.name === 'NotificacaoCard').length, 0);
const leitura = context().ultimosDTOs.leituraNotificacoes;
assert.equal(leitura.notificacaoIds.join(','), 'n1,n2'); assert.equal(leitura.empresaId, empresa.id);
context().marcarComoLidas();
assert.equal(context().ultimosDTOs.leituraNotificacoes, leitura);
const { PerfilScreen } = load(path.join(root, 'screens/PerfilScreen.tsx'));
assert.equal(find(render(component(PerfilScreen)), 'OpcaoConta', 'title', 'Notificações').subtitle, '0 não lidas');
const novoProvider = component(AgricultorProvider, { children: null });
assert.equal(novoProvider.render().props.value.notificacoes.filter(n => !n.lida).length, 2);
assert.equal(Object.keys(novoProvider.render().props.value.ultimosDTOs).length, 0);
console.log('Agricultor: eventos, DTOs, seletores, filtros, pesquisa e leitura em memória passaram.');

// Confere também a composição completa de cada tela com React e RN Web reais.
// Área segura e SVG têm adaptadores de servidor; Modal não é renderizado pelo SSR.
cache.clear();
reactRuntime = React;
nativeRuntime = require('react-native-web');
safeAreaRuntime = {
  SafeAreaView: ({ children, style }) => React.createElement(nativeRuntime.View, { style }, children),
  useSafeAreaInsets: () => ({ top: 0, right: 0, bottom: 0, left: 0 }),
};
svgRuntime = {
  __esModule: true,
  default: ({ children, width, height, viewBox, fill }) => React.createElement('svg', { width, height, viewBox, fill }, children),
  Path: props => React.createElement('path', props),
};
const { renderToStaticMarkup } = require('react-dom/server');
const ProviderWeb = load(path.join(root, 'context/AgricultorContext.tsx')).AgricultorProvider;
for (const [name, title, props] of [
  ['TarefasScreen', 'Tarefas da empresa'], ['CriarTarefaScreen', 'Criar tarefa'],
  ['CriarTarefaScreen', 'Criar tarefa', { selecionarParcela: true }],
  ['TarefaAtribuidaScreen', 'Tarefa atribuída'], ['EquipaScreen', 'A sua equipa'],
  ['RegistarOperadorScreen', 'Registar operador'], ['OperadorRegistadoScreen', 'Operador registado'],
  ['NotificacoesScreen', 'Alertas'], ['PerfilScreen', 'Perfil e empresa'],
]) {
  const Screen = load(path.join(root, `screens/${name}.tsx`))[name];
  const html = renderToStaticMarkup(React.createElement(ProviderWeb, null, React.createElement(Screen, props)));
  assert.ok(html.includes(title), `A tela ${name} deve renderizar seu título.`);
}
console.log('Agricultor: as nove composições renderizaram com React e React Native Web.');
