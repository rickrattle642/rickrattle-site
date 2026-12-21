// Biblioteca de decisões da versão experimental. A profundidade fica para a live.
// IDs estáveis e condições declarativas para uma futura integração de votações.
const o = (id, label) => ({ id, label });
const options = pairs => pairs.map(([id, label]) => o(id, label));
const other = o('other', 'Outra proposta');
const later = o('later', 'Por definir');
const q = (id, stage, prompt, pairs, extra = {}) => ({
  id, stage, prompt, options: [...options(pairs), other, later], ...extra
});
const eq = (question, value) => ({ question, equals: value });
const any = (...rules) => ({ any: rules });
const not = rule => ({ not: rule });
const multi = any(eq('mode', 'multi'), eq('mode', 'hybrid'));
const primary = (...values) => any(...values.map(value => eq('genre', value)));
const genres = [
  ['adventure', 'Aventura'], ['rpg', 'RPG'], ['racing', 'Corridas'],
  ['platform', 'Plataformas'], ['puzzle', 'Puzzle'], ['strategy', 'Estratégia'],
  ['simulation', 'Simulação / Gestão'], ['survival', 'Sobrevivência'],
  ['sports', 'Desporto'], ['party', 'Party game'], ['sandbox', 'Sandbox'],
  ['action', 'Ação']
];

export const questions = [
  q('mode', 'Conceito', 'Que tipo de jogo queremos criar?', [
    ['solo', 'Singleplayer'], ['multi', 'Multiplayer'], ['hybrid', 'Híbrido (solo + multiplayer)']
  ], { hint: 'O modo de jogo determina que perguntas vêm a seguir.' }),
  q('solo', 'Conceito', 'Que experiência queremos oferecer a quem joga sozinho?', [
    ['story', 'Uma aventura ou história'], ['challenge', 'Desafios e recordes'],
    ['explore', 'Explorar e experimentar livremente'], ['sim', 'Criar e gerir']
  ], { when: eq('mode', 'solo') }),
  q('interaction', 'Conceito', 'Como interagem os jogadores?', [
    ['coop', 'Cooperativo'], ['competitive', 'Competitivo'], ['both', 'Cooperativo e competitivo'],
    ['social', 'Social / Party game']
  ], { when: multi }),
  q('connection', 'Conceito', 'Como participam os jogadores?', [
    ['online', 'Multiplayer online'], ['local', 'Multiplayer local'],
    ['chat', 'Através do chat da Twitch'], ['combined', 'Combinação de sistemas']
  ], { when: multi }),
  q('genre', 'Conceito', 'Qual é o género principal?', genres,
    { hint: 'Pode ser um género conhecido ou uma ideia totalmente nova.' }),
  q('secondary', 'Conceito', 'Queremos misturar géneros?', [['none', 'Não, um género é suficiente'], ...genres],
    { excludeFrom: 'genre', hint: 'Se a combinação for estranha, ainda melhor. Também podes avançar com um só género.' }),

  // Só uma pergunta de jogabilidade por conceito: o género principal define
  // a ramificação. O género secundário enriquece o conceito, sem alongar o teste.
  q('racing', 'Jogabilidade', 'O que torna as corridas ou o desporto interessantes?', [
    ['competition', 'Competição e pontuação'], ['obstacles', 'Obstáculos e desafios'],
    ['explore', 'Percursos e liberdade'], ['teamwork', 'Trabalho de equipa']
  ], { when: primary('racing', 'sports') }),
  q('rpg', 'Jogabilidade', 'O que queremos fazer na nossa aventura?', [
    ['explore', 'Explorar e descobrir'], ['quests', 'Completar missões e desafios'],
    ['progression', 'Evoluir e desbloquear habilidades'], ['story', 'Tomar decisões e criar uma história']
  ], { when: primary('rpg', 'adventure') }),
  q('puzzle', 'Jogabilidade', 'Que tipo de desafios queremos superar?', [
    ['logic', 'Lógica e enigmas'], ['movement', 'Movimento e precisão'],
    ['physics', 'Física e experimentação'], ['creative', 'Soluções criativas']
  ], { when: primary('puzzle', 'platform') }),
  q('strategy', 'Jogabilidade', 'O que queremos gerir ou planear?', [
    ['resources', 'Recursos e economia'], ['build', 'Construção e expansão'],
    ['decisions', 'Decisões táticas'], ['systems', 'Sistemas e acontecimentos inesperados']
  ], { when: primary('strategy', 'simulation') }),
  q('sandbox', 'Jogabilidade', 'Que liberdade queremos dar ao jogador?', [
    ['build', 'Construir e criar'], ['experiment', 'Experimentar à vontade'],
    ['explore', 'Explorar e descobrir'], ['survive', 'Adaptar-se ao mundo e aos desafios']
  ], { when: primary('sandbox', 'survival') }),
  q('party', 'Jogabilidade', 'Qual é o principal desafio?', [
    ['mini', 'Minijogos e rondas'], ['social', 'Interação e dedução social'],
    ['movement', 'Movimento e obstáculos'], ['score', 'Provas e pontuação']
  ], { when: primary('action', 'party') }),
  q('loop', 'Jogabilidade', 'O que queremos que o jogador faça?', [
    ['explore', 'Explorar e descobrir'], ['compete', 'Competir e superar desafios'],
    ['build', 'Construir e criar'], ['solve', 'Resolver problemas'], ['coop', 'Colaborar']
  ], { when: not(primary(...genres.map(([id]) => id))) }),

  q('perspective', 'Jogabilidade', 'Como queremos ver ou controlar o jogo?', [
    ['first', 'Primeira pessoa'], ['third', 'Terceira pessoa'],
    ['top', 'Vista de cima / Isométrica'], ['side', 'Vista lateral'],
    ['management', 'Interface ou vista abstrata']
  ]),
  q('setting', 'Identidade', 'Em que tipo de universo acontece o jogo?', [
    ['real', 'Realista'], ['fantasy', 'Fantasia'], ['scifi', 'Ficção científica'],
    ['historical', 'Histórico'], ['surreal', 'Surrealista ou absurdo'], ['none', 'Sem universo definido']
  ]),
  q('tone', 'Identidade', 'Que ambiente queremos criar?', [
    ['serious', 'Sério e desafiante'], ['relaxed', 'Descontraído'], ['humor', 'Humorístico e caótico'],
    ['mystery', 'Misterioso'], ['mixed', 'Mistura de estilos']
  ]),
  q('scope', 'Protótipo', 'Quão ambicioso deve ser o primeiro jogo?', [
    ['micro', 'Muito simples — poucas sessões'], ['small', 'Pequeno — cerca de um mês'],
    ['long', 'Maior — várias sessões ou meses']
  ], { hint: 'É apenas uma ideia de dimensão, sem compromisso.' })
];
