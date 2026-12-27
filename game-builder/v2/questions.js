// Biblioteca de decisões da versão experimental. A profundidade fica para a live.
// IDs estáveis e condições declarativas para uma futura integração de votações.
const o = (id, label) => ({ id, label });
const options = pairs => pairs.map(([id, label]) => o(id, label));
const other = o('other', 'Ideia do chat');
const later = o('later', 'Decidir em direto');
// A escrita livre fica reservada à identidade e ao nome da prova.
const never = { any: [] };
const q = (id, stage, prompt, pairs, extra = {}) => ({
  id, stage, prompt, options: [...options(pairs), id === 'genre' ? o('other','Inventar o nome da prova') : other, id === 'mode' ? o('later', 'A solo · saltar o desafio pessoal') : later], ...extra,
  ...(!['secondary','genre','style','setting','tone'].includes(id) ?
    { optionConditions: { ...extra.optionConditions, other: never, ...(id === 'mode' ? {} : {later: never}) } } : {})
});
const eq = (question, value) => ({ question, equals: value });
const any = (...rules) => ({ any: rules });
const not = rule => ({ not: rule });
const multi = any(eq('mode', 'multi'), eq('mode', 'hybrid'));
const primary = (...values) => any(...values.map(value => eq('genre', value)));
// Os IDs são internos. A escolha de modo distingue logo local e online.
const online = eq('mode', 'multi');
const soloCamera = not(multi);
const genres = [
  ['action', 'Beat ’em up · à pancada na arena'],
  ['racing', 'Corrida num circuito curto'], ['sports', 'Desporto de rua'],
  ['platform', 'Plataformas numa sala'], ['puzzle', 'Puzzle de chão'],
  ['adventure', 'Caça às relíquias'], ['rpg', 'Duelo com um boss'],
  ['strategy', 'Defender um botão'], ['simulation', 'Despachar encomendas'],
  ['survival', 'Sobreviver às ondas'], ['sandbox', 'Derrubar alvos'],
  ['party', 'Prova de obstáculos']
];
export const questions = [
  q('mode', 'Conceito', 'Como vamos jogar?', [
    ['solo', 'A solo'], ['async', 'Por recordes · cada um joga à sua vez'],
    ['hybrid', 'Multijogador local · 2 a 4 no mesmo ecrã'],
    ['multi', 'Multijogador online · sala privada para 2 a 4']
  ], { hint: 'Uma arena, uma mecânica e rondas de 2 a 5 minutos. Online, simplificamos a mecânica para dar tempo à rede.' }),
  q('solo', 'Conceito', 'O que te faz carregar em «outra vez»?', [
    ['story','Marcar 10 pontos antes do fim'], ['challenge','Bater a minha pontuação'],
    ['explore','Terminar a ronda sem falhar'], ['sim','Fazer uma série sem falhar']
  ], { when: eq('mode','solo') }),
  q('interaction', 'Conceito', 'Somos uma equipa ou vai acabar a amizade?', [
    ['coop','Cooperativo · todos pelo mesmo objetivo'],
    ['competitive','Cada um por si · ganha quem marcar mais'],
    ['both','Dois contra dois · uma pontuação por equipa'],
    ['social','À vez · uma tentativa por pessoa']
  ], { when: multi, optionConditions: { both: not(online), social: not(online) },
    hint: 'Em cooperação partilhamos a pontuação. Na competição, a mesma ação dá pontos a cada lado.' }),
  q('connection', 'Conceito', 'Que recorde vai dar direito a bazófia?', [
    ['online','Mais pontos numa ronda'], ['local','Maior série sem falhar'],
    ['chat','Mais acertos nos últimos 30 segundos'], ['combined','Menor tempo até aos 10 pontos']
  ], { when: eq('mode','async'), hint: 'A mesma prova para todos. No protótipo, partilhamos o resultado no chat.' }),
  q('genre', 'Conceito', 'Qual é a atração principal?', genres, {
    hint: 'Escolhe uma só mecânica. O chat pode dar um nome à prova. A ação fica limitada à lista de jogabilidade.',
    optionConditions: { sandbox: not(online), simulation: not(online) }
  }),
  q('secondary', 'Conceito', 'Quem é que se meteu nesta alhada?', [
    ['none','Uma personagem original do chat'], ['adventure','Um explorador de chinelos'],
    ['rpg','Um mago de baixa médica'], ['racing','Uma francesinha com rodas'],
    ['platform','Uma torradeira olímpica'], ['puzzle','Um cubo com dúvidas'],
    ['strategy','O Professor Rick'], ['simulation','Um estafeta de trotinete'],
    ['survival','Uma barata de capacete'], ['sports','Uma bola com bigode'],
    ['party','A Cartomante de férias'], ['sandbox','Um pato de borracha'],
    ['action','Um arrumador de carros ninja']
  ], { hint: 'É o visual. Em multijogador, mudamos as cores da mesma personagem.' }),
  q('racing', 'Jogabilidade', 'O que dá pontos na pista ou no campo?', [
    ['competition','Passar entre duas bandeiras'], ['obstacles','Contornar cones sem tocar'],
    ['explore','Cruzar portões pela ordem indicada'], ['teamwork','Levar a bola até à baliza']
  ], { when: primary('racing','sports'), optionConditions: { teamwork: not(online) } }),
  q('rpg', 'Jogabilidade', 'Quando é que vale a pena avançar?', [
    ['explore','Quando o alvo começa a brilhar'], ['quests','Quando a seta aponta para o alvo'],
    ['progression','Quando o escudo desaparece'], ['story','Quando soa o gongo']
  ], { when: primary('rpg','adventure'), hint: 'Um alvo de cada vez. Um toque no momento certo vale um ponto.' }),
  q('puzzle', 'Jogabilidade', 'Como descobrimos onde pôr os pés?', [
    ['logic','Seguir os números de 1 a 3'], ['movement','Procurar a casa iluminada'],
    ['physics','Saltar antes de o chão cair'], ['creative','Pisar o símbolo do ecrã']
  ], { when: primary('puzzle','platform'), optionConditions: { physics: not(online) } }),
  q('strategy', 'Jogabilidade', 'Como desviamos as caixas antes que seja tarde?', [
    ['resources','Escolher a saída esquerda ou direita'], ['build','Levantar uma barreira'],
    ['decisions','Carregar na cor certa'], ['systems','Rodar uma seta']
  ], { when: primary('strategy','simulation'), optionConditions: { build: not(online), systems: not(online) } }),
  q('sandbox', 'Jogabilidade', 'Que padrão seguem as ondas ou os alvos?', [
    ['build','Uma fila de cada vez'], ['experiment','Aos pares'],
    ['explore','Alternam entre três posições'], ['survive','Cada vez mais depressa']
  ], { when: primary('sandbox','survival') }),
  q('party', 'Jogabilidade', 'Que rasteira nos prega a arena?', [
    ['mini','O chão pisca antes de ficar perigoso'], ['social','Há cones falsos de bigode'],
    ['movement','Uma barra atravessa o chão'], ['score','A zona segura muda a cada 15 segundos']
  ], { when: primary('party') }),
  q('brawler', 'Jogabilidade', 'Qual é a graça da pancadaria?', [
    ['combo','Três golpes seguidos com o mesmo botão'],
    ['throw','Atirar cadeiras de plástico'],
    ['wave','Três vagas de rufias e um chefe final'],
    ['timing','Acertar no instante em que o adversário baixa a guarda'],
    ['ring','Empurrar para fora do ringue com um golpe']
  ], { when: primary('action'), hint: 'Uma só especialidade. A solo, à vez ou em cooperação enfrentamos rufias. Nos confrontos diretos, enfrentamos os outros jogadores.',
    optionConditions: { throw: not(online), wave: {all:[not(online),not(eq('interaction','competitive')),not(eq('interaction','both'))]},
      timing: not(multi) } }),
  q('loop', 'Jogabilidade', 'Qual é a única ação que dá pontos?', [
    ['explore','Tocar na estrela'], ['compete','Passar pelo arco'],
    ['build','Empurrar a caixa para o círculo'], ['solve','Pisar o símbolo indicado'], ['coop','Acertar no alvo']
  ], { when: not(primary(...genres.map(([id]) => id))), optionConditions: { build: not(online) } }),
  q('perspective', 'Jogabilidade', 'De onde vemos a ação?', [
    ['first','Primeira pessoa'], ['third','Atrás da personagem'],
    ['top','Vista de cima'], ['side','Lateral 2D'], ['depth','Lateral 2.5D · também andamos em profundidade'],
    ['management','Câmara fixa num canto da arena']
  ], { optionConditions: { first: soloCamera, third: soloCamera } }),
  q('style', 'Identidade', 'Que aspeto tem o jogo?', [
    ['pixel','Pixel art de salão de jogos'], ['low','3D com poucos polígonos'],
    ['comic','Banda desenhada'], ['paper','Recortes de cartão'], ['neon','Silhuetas de néon']
  ]),
  q('setting', 'Identidade', 'Onde se passa a nossa história?', [
    ['real','Uma esplanada na Ribeira'], ['fantasy','Uma masmorra da loja dos 300'],
    ['scifi','Uma nave com bancos do metro do Porto'], ['historical','O recreio da Universidade do Rick'],
    ['surreal','A Barraca da Feira na Lua'], ['none','Um armazém depois da festa']
  ]),
  q('tone', 'Identidade', 'Que som merece uma jogada perfeita?', [
    ['serious','Um gongo de combate'], ['relaxed','O plim do micro-ondas'],
    ['humor','O Rick a gritar «Ó MANO!»'], ['mystery','Um sussurro do Casarão'], ['mixed','Uma buzina de pato']
  ]),
  q('scope', 'Protótipo', 'Como contamos a nossa história?', [
    ['micro','Direto à ação · sem história'], ['small','Uma frase no início e outra no fim'],
    ['long','História original em três vinhetas · início, reviravolta e fim']
  ], { hint: 'O chat inventa o enredo. Usamos imagens fixas e legendas, sem diálogos ramificados ou níveis extra.' })
];
