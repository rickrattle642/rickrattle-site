// Biblioteca de decisões reutilizável. IDs estáveis para uma futura integração live.
// As condições são dados, não código dependente da interface.
const o = (id, label) => ({ id, label });
const options = (pairs) => pairs.map(([id, label]) => o(id, label));
const other = o('other', 'Outra proposta');
const later = o('later', 'Por definir');
const q = (id, stage, prompt, pairs, extra = {}) => ({
  id, stage, prompt, options: [...options(pairs), other, later], ...extra
});
const eq = (question, value) => ({ question, equals: value });
const all = (...rules) => ({ all: rules });
const any = (...rules) => ({ any: rules });
const not = (rule) => ({ not: rule });
const multi = any(eq('mode', 'multi'), eq('mode', 'hybrid'));
const genre = (value) => any(eq('genre', value), eq('secondary', value));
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
  q('solo', 'Conceito', 'Qual é o foco da experiência individual?', [
    ['story', 'Narrativa'], ['challenge', 'Desafios e níveis'], ['explore', 'Exploração e liberdade'],
    ['sim', 'Simulação'], ['score', 'Superar recordes']
  ], { when: eq('mode', 'solo') }),
  q('hybrid', 'Conceito', 'Qual é o modo prioritário?', [
    ['solo', 'Singleplayer com multiplayer'], ['multi', 'Multiplayer com modo solo'],
    ['equal', 'Ambos igualmente importantes']
  ], { when: eq('mode', 'hybrid') }),
  q('interaction', 'Conceito', 'Como interagem os jogadores?', [
    ['coop', 'Cooperativo'], ['competitive', 'Competitivo'], ['both', 'Cooperativo e competitivo'],
    ['social', 'Social / Party game']
  ], { when: multi }),
  q('connection', 'Conceito', 'Como participam os jogadores?', [
    ['local', 'Multiplayer local'], ['online', 'Multiplayer online'],
    ['chat', 'Através do chat da Twitch'], ['combined', 'Combinação de sistemas']
  ], { when: multi }),
  q('players', 'Conceito', 'Quantos participantes por sessão?', [
    ['2', '2'], ['3-4', '3–4'], ['5-8', '5–8'], ['9-16', '9–16'], ['17+', '17 ou mais']
  ], { when: multi }),
  q('teams', 'Conceito', 'Como são organizados os participantes?', [
    ['individual', 'Individualmente'], ['shared', 'Todos na mesma equipa'], ['fixed', 'Equipas fixas'],
    ['random', 'Equipas aleatórias'], ['asymmetric', 'Equipas assimétricas']
  ], { when: multi }),
  q('chatTiming', 'Conceito', 'Como deve o chat influenciar o jogo?', [
    ['async', 'Decisões por rondas ou turnos'], ['collective', 'Votações coletivas'],
    ['individual', 'Ações individuais não simultâneas'], ['live', 'Interação em tempo real']
  ], { when: all(multi, any(eq('connection', 'chat'), eq('connection', 'combined'))),
       hint: 'O atraso da Twitch favorece ações que não dependam de reflexos imediatos.' }),
  q('genre', 'Conceito', 'Qual é o género principal?', genres,
    { hint: 'Não encontras o que imaginaste? Experimenta uma proposta livre.' }),
  q('secondary', 'Conceito', 'Queremos combinar géneros?', [['none', 'Não, um género é suficiente'], ...genres],
    { excludeFrom: 'genre' }),

  q('racing', 'Jogabilidade', 'Que tipo de experiência de corridas?', [
    ['tracks', 'Circuitos'], ['open', 'Mundo aberto'], ['time', 'Contrarrelógio'], ['obstacles', 'Corridas com obstáculos']
  ], { when: genre('racing') }),
  q('racingMulti', 'Jogabilidade', 'Como competem ou colaboram os participantes nas corridas?', [
    ['simultaneous', 'Corridas simultâneas'], ['async', 'Tempos e recordes assíncronos'],
    ['relay', 'Estafetas em equipa'], ['mixed', 'Vários formatos']
  ], { when: all(multi, genre('racing')) }),
  q('racingSolo', 'Jogabilidade', 'Que desafios de corrida queremos para um jogador?', [
    ['ai', 'Adversários controlados por IA'], ['records', 'Recordes pessoais'], ['career', 'Campeonatos e carreira'],
    ['trials', 'Desafios e percursos']
  ], { when: all(eq('mode', 'solo'), genre('racing')) }),
  q('rpg', 'Jogabilidade', 'Qual é o foco dos elementos RPG?', [
    ['progression', 'Progressão de personagem'], ['explore', 'Exploração'], ['quests', 'Missões'],
    ['custom', 'Personalização']
  ], { when: genre('rpg') }),
  q('puzzle', 'Jogabilidade', 'Que tipo de puzzles queremos?', [
    ['logic', 'Lógica'], ['physics', 'Física'], ['words', 'Palavras e conhecimento'], ['mystery', 'Mistério']
  ], { when: genre('puzzle') }),
  q('strategy', 'Jogabilidade', 'Como funciona a estratégia?', [
    ['real-time', 'Tempo real'], ['turns', 'Por turnos'], ['resources', 'Gestão de recursos'],
    ['mixed', 'Combinação de sistemas']
  ], { when: genre('strategy') }),
  q('simulation', 'Jogabilidade', 'O que queremos simular?', [
    ['business', 'Gestão de um negócio'], ['build', 'Construção'], ['activity', 'Profissão ou atividade'],
    ['life', 'Vida quotidiana'], ['systems', 'Sistemas e ecossistemas']
  ], { when: genre('simulation') }),
  q('party', 'Jogabilidade', 'Qual é a estrutura do party game?', [
    ['mini', 'Minijogos'], ['social', 'Dedução social'], ['quiz', 'Quiz'], ['rounds', 'Desafios por rondas']
  ], { when: genre('party') }),
  q('platform', 'Jogabilidade', 'Qual é o foco das plataformas?', [
    ['precision', 'Precisão de movimento'], ['explore', 'Exploração'], ['obstacles', 'Obstáculos'],
    ['puzzles', 'Resolução de puzzles']
  ], { when: genre('platform') }),
  q('survival', 'Jogabilidade', 'Qual é o foco da sobrevivência?', [
    ['resources', 'Gestão de recursos'], ['build', 'Construção'], ['explore', 'Exploração'],
    ['environment', 'Desafios ambientais']
  ], { when: genre('survival') }),
  q('sandbox', 'Jogabilidade', 'Que liberdade queremos oferecer?', [
    ['build', 'Construção'], ['experiment', 'Experimentação'], ['explore', 'Exploração'],
    ['creation', 'Criação de conteúdo']
  ], { when: genre('sandbox') }),
  q('adventure', 'Jogabilidade', 'Qual é o foco da aventura?', [
    ['explore', 'Exploração'], ['mystery', 'Mistério e descoberta'], ['quests', 'Missões e desafios'],
    ['story', 'Narrativa']
  ], { when: genre('adventure') }),
  q('sports', 'Jogabilidade', 'Que direção queremos para o desporto?', [
    ['realistic', 'Simulação realista'], ['arcade', 'Arcade'], ['invented', 'Desporto inventado'],
    ['management', 'Gestão de equipa']
  ], { when: genre('sports') }),
  q('action', 'Jogabilidade', 'Que tipo de ação queremos privilegiar?', [
    ['movement', 'Movimento e agilidade'], ['challenge', 'Desafios de reação'], ['arena', 'Desafios em arena'],
    ['adventure', 'Ação e exploração']
  ], { when: genre('action') }),
  q('perspective', 'Jogabilidade', 'Qual é a perspetiva do jogo?', [
    ['first', 'Primeira pessoa'], ['third', 'Terceira pessoa'], ['top', 'Top-down'],
    ['iso', 'Isométrica'], ['side', 'Vista lateral'], ['management', 'Interface de gestão'],
    ['abstract', 'Sem câmara convencional']
  ]),
  q('world', 'Jogabilidade', 'Como é estruturado o espaço de jogo?', [
    ['open', 'Mundo aberto'], ['levels', 'Níveis independentes'], ['hub', 'Mapa central com zonas'],
    ['arena', 'Arena'], ['procedural', 'Geração procedural'], ['none', 'Sem mundo físico']
  ]),
  q('loop', 'Jogabilidade', 'Qual é a atividade principal do jogador?', [
    ['explore', 'Explorar'], ['compete', 'Competir'], ['build', 'Construir'], ['manage', 'Gerir'],
    ['solve', 'Resolver desafios'], ['collect', 'Colecionar'], ['coop', 'Cooperar']
  ], { hint: 'O core loop: aquilo que o jogador faz repetidamente durante o jogo.' }),
  q('objective', 'Jogabilidade', 'Qual é o objetivo principal?', [
    ['challenges', 'Completar desafios'], ['score', 'Obter a melhor pontuação'],
    ['win', 'Vencer uma competição'], ['progress', 'Progredir continuamente'],
    ['discover', 'Descobrir o mundo'], ['none', 'Sem objetivo fixo']
  ]),
  q('session', 'Jogabilidade', 'Como são estruturadas as sessões de jogo?', [
    ['quick', 'Partidas rápidas'], ['rounds', 'Rondas'], ['levels', 'Níveis'],
    ['long', 'Sessões prolongadas'], ['persistent', 'Mundo persistente']
  ]),
  q('progression', 'Jogabilidade', 'Existe um sistema de progressão?', [
    ['character', 'Progressão de personagem'], ['unlock', 'Desbloqueio de conteúdo'], ['rank', 'Rankings'],
    ['world', 'Progressão de mundo'], ['none', 'Sem progressão']
  ]),
  q('narrative', 'Identidade', 'O jogo precisa de uma narrativa?', [
    ['main', 'História principal'], ['environment', 'Narrativa ambiental'],
    ['emergent', 'História criada pelos jogadores'], ['none', 'Sem narrativa']
  ]),
  q('story', 'Identidade', 'Que estrutura narrativa queremos?', [
    ['linear', 'Linear'], ['branching', 'Ramificada'], ['emergent', 'Emergente'], ['episodic', 'Episódica']
  ], { when: all({ question: 'narrative', answered: true }, not(any(eq('narrative', 'none'), eq('narrative', 'later')))) }),
  q('setting', 'Identidade', 'Em que universo decorre o jogo?', [
    ['real', 'Realista'], ['fantasy', 'Fantasia'], ['scifi', 'Ficção científica'], ['historical', 'Histórico'],
    ['surreal', 'Surrealista'], ['abstract', 'Abstrato'], ['none', 'Sem universo definido']
  ]),
  q('character', 'Identidade', 'Quem ou o que controlamos?', [
    ['defined', 'Personagem definida'], ['custom', 'Personagem personalizável'], ['vehicle', 'Veículo'],
    ['team', 'Equipa ou organização'], ['abstract', 'Entidade abstrata'], ['none', 'Sem personagem']
  ]),
  q('tone', 'Identidade', 'Qual é o tom do jogo?', [
    ['serious', 'Sério'], ['relaxed', 'Descontraído'], ['humor', 'Humorístico'], ['mystery', 'Misterioso'],
    ['absurd', 'Absurdo'], ['mixed', 'Combinação de estilos']
  ]),
  q('art', 'Identidade', 'Qual é a direção visual?', [
    ['realistic', 'Realista'], ['stylized', 'Estilizada'], ['low-poly', 'Low-poly'], ['cartoon', 'Cartoon'],
    ['pixel', 'Pixel art'], ['minimal', 'Minimalista']
  ]),
  q('scope', 'Protótipo', 'Qual é a ambição inicial do projeto?', [
    ['micro', 'Micro game — 1–2 sessões'], ['small', 'Small game — 4–6 sessões'],
    ['medium', 'Medium game — 8–12 sessões'], ['long', 'Projeto de longo prazo']
  ], { hint: 'Duração indicativa, não uma promessa. Depende das escolhas e dos testes.' }),
  q('prototype', 'Protótipo', 'O que deve demonstrar o primeiro protótipo?', [
    ['mechanic', 'Mecânica principal'], ['movement', 'Movimento e interação'],
    ['environment', 'Ambiente e exploração'], ['loop', 'Core gameplay loop'],
    ['multi', 'Interação multiplayer']
  ], { optionConditions: { multi } })
];
