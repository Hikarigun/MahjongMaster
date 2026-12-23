export type AppTab =
  | 'dashboard'
  | 'discard'
  | 'waits'
  | 'defense'
  | 'scoring'
  | 'yaku-mission'
  | 'match'
  | 'lessons'
  | 'yaku'
  | 'glossary';

export interface StudyDay {
  day: number;
  week: 1 | 2;
  title: string;
  focus: string;
  goal: string;
  durationMin: number;
  targetTab: AppTab;
  lessonId?: string;
}

export const FOURTEEN_DAY_PLAN: StudyDay[] = [
  {
    day: 1,
    week: 1,
    title: 'Regras de Torneio & Zero Chombo',
    focus: 'Entender Furiten, Yaku obrigatório e os 5 blocos',
    goal: 'Leia a Lição 1 + faça 10 descartes no Treino de Eficiência',
    durationMin: 25,
    targetTab: 'lessons',
    lessonId: 'tournament-rules',
  },
  {
    day: 2,
    week: 1,
    title: 'A Teoria dos 5 Blocos',
    focus: 'Cortar honras/terminais isolados e evitar 6 blocos',
    goal: 'Leia a Lição 2 + acerte 15 descartes (meta: 70%+ ótimo)',
    durationMin: 30,
    targetTab: 'discard',
    lessonId: 'five-block-theory',
  },
  {
    day: 3,
    week: 1,
    title: 'Os 8 Yakus que Decidem 90% das Mãos',
    focus: 'Riichi, Tanyao, Pinfu, Yakuhai, Menzen Tsumo, Chiitoi, Toitoi, Honitsu',
    goal: 'Explore a Enciclopédia de Yaku + faça 10 mãos no Quiz de Pontuação',
    durationMin: 25,
    targetTab: 'yaku',
  },
  {
    day: 4,
    week: 1,
    title: 'Esperas Básicas Sem Errar',
    focus: 'Ryanmen, Kanchan, Penchan, Shanpon e Tanki instantâneos',
    goal: 'Complete 15 puzzles no Treino de Esperas (Modo Básico)',
    durationMin: 25,
    targetTab: 'waits',
  },
  {
    day: 5,
    week: 1,
    title: 'Formas Complexas & Dupla Chance',
    focus: 'Nakabukure (3445), Nobetan (2345), Sanmenchan (23456), Ryankan',
    goal: 'Leia a Lição 3 + faça 10 puzzles no Modo Complexo de Esperas',
    durationMin: 30,
    targetTab: 'lessons',
    lessonId: 'complex-shapes',
  },
  {
    day: 6,
    week: 1,
    title: 'Quando Abrir a Mão (Naki) vs Fechada',
    focus: 'Parar de abrir mão sem valor ou sem Yaku',
    goal: 'Leia a Lição 4 + resolva 6 dilemas no modo WWYD de Torneio',
    durationMin: 30,
    targetTab: 'discard',
    lessonId: 'when-to-call',
  },
  {
    day: 7,
    week: 1,
    title: 'Primeiro Simulado com Coach IA',
    focus: 'Aplicar velocidade e limpeza de mão em mesa real',
    goal: 'Jogue 1 partida Tonpuusen (4 rodadas) com o Coach ligado',
    durationMin: 35,
    targetTab: 'match',
  },
  {
    day: 8,
    week: 2,
    title: 'Sobrevivência: Betaori & Genbutsu',
    focus: 'O segredo de nunca ficar em 4º lugar: não dar Deal-in!',
    goal: 'Leia a Lição 6 + acerte 15 exercícios de Defesa',
    durationMin: 30,
    targetTab: 'defense',
    lessonId: 'defense-betaori',
  },
  {
    day: 9,
    week: 2,
    title: 'Suji, Kabe (No-Chance) & Armadilhas',
    focus: 'Ler a mesa quando não existem Genbutsu na mão',
    goal: 'Faça 20 cenários de Defesa focados em Kabe e Suji (meta: 80%+)',
    durationMin: 30,
    targetTab: 'defense',
  },
  {
    day: 10,
    week: 2,
    title: 'Riichi vs Dama & Push vs Fold',
    focus: 'Saber exatamente quando encarar um Riichi e quando desistir',
    goal: 'Leia as Lições 5 e 7 + complete todos os cenários WWYD',
    durationMin: 35,
    targetTab: 'lessons',
    lessonId: 'push-fold',
  },
  {
    day: 11,
    week: 2,
    title: 'Contagem Rápida de Han, Fu & Pagamentos',
    focus: 'Dominar 20/25/30/40 Fu e tabela de 1 a 5 Han para torneio presencial',
    goal: 'Acerte 15 mãos no Treinador de Pontuação (Médio/Difícil)',
    durationMin: 30,
    targetTab: 'scoring',
  },
  {
    day: 12,
    week: 2,
    title: 'Visão de Raio-X: Chinitsu & 1-Shanten',
    focus: 'Acelerar leitura de múltiplas esperas sob pressão de relógio',
    goal: '15 descartes 1-shanten + 8 puzzles de Chinitsu',
    durationMin: 35,
    targetTab: 'waits',
  },
  {
    day: 13,
    week: 2,
    title: 'Tática de Placar & All-Last',
    focus: 'Gerenciar diferença de pontos e jogar pelo 1º ou fugir do 4º',
    goal: 'Leia a Lição 8 + jogue 2 Tonpuusens (1 sem Coach!)',
    durationMin: 40,
    targetTab: 'match',
    lessonId: 'tournament-strategy',
  },
  {
    day: 14,
    week: 2,
    title: 'Aquecimento Final Pré-Torneio',
    focus: 'Confiança, ritmo calmo e zero erros bobos',
    goal: '10 Eficiência + 10 Defesa + 5 Esperas + 1 Partida sem Coach',
    durationMin: 30,
    targetTab: 'match',
  },
];

export interface LessonSection {
  heading: string;
  body: string;
  tilesExample?: string; // notação MPSZ
  tilesCaption?: string;
  keyTip?: string;
}

export interface Lesson {
  id: string;
  number: number;
  title: string;
  subtitle: string;
  readTimeMin: number;
  level: 'Essencial' | 'Intermediário' | 'Torneio';
  sections: LessonSection[];
  practiceTab: AppTab;
}

export const LESSONS: Lesson[] = [
  {
    id: 'tournament-rules',
    number: 1,
    title: 'Regras de Torneio, Furiten & Zero Chombo',
    subtitle: 'Evite penalidades caras (-8000 a -12000 pts!) e entenda a base do Riichi.',
    readTimeMin: 6,
    level: 'Essencial',
    practiceTab: 'discard',
    sections: [
      {
        heading: '1. A Regra de Ouro: Sem Yaku, Sem Vitória!',
        body: 'No Riichi Mahjong, completar 4 grupos + 1 par NÃO basta para vencer — você precisa de pelo menos 1 Yaku válido. Dora (incluindo Red 5) dá pontos extras, mas NUNCA conta como Yaku! O erro mais comum de iniciantes em torneio é chamar Pon ou Chi cedo sem perceber que perdeu o Riichi e ficou sem Tanyao nem Yakuhai.',
        tilesExample: '123m456p789s234m55p',
        tilesCaption: 'Se esta mão for ABERTA (ex: chamou Chi em 123m), ela NÃO tem Tanyao (tem 1m e 9s), NÃO tem Yakuhai e NÃO pode dar Riichi -> 0 Yaku (inválida!).',
        keyTip: 'Antes de clicar/falar Chi ou Pon, pergunte em voz baixa mentalmente: "QUAL será o meu Yaku?"',
      },
      {
        heading: '2. Os 3 Tipos de Furiten (E Como Não Cair Neles)',
        body: 'Estar em Furiten significa que você NÃO pode vencer por RON (apenas por TSUMO!). Você entra em Furiten em 3 situações: (A) Furiten Permanente: qualquer UMA das suas peças de espera está nos seus próprios descartes (mesmo se tiver outra espera limpa!). (B) Furiten Temporário: alguém descartou sua peça vencedora e você passou — dura até a sua próxima compra. (C) Furiten Pós-Riichi: após declarar Riichi, se você deixar passar sua peça vencedora, fica em Furiten pelo resto da mão!',
        tilesExample: '234m567p678s45m99p',
        tilesCaption: 'Esperando 3m e 6m. Se você descartou 3m no turno 2, você NÃO pode dar Ron nem no 6m! Só Tsumo!',
        keyTip: 'Declarar Ron em Furiten em torneio presencial é CHOMBO (falta grave)! Sempre confira seu próprio rio antes de dar Ron.',
      },
      {
        heading: '3. Kuikae (Troca Proibida ao Chamar)',
        body: 'Quando você chama Chi ou Pon, não pode descartar imediatamente a mesma peça que acabou de chamar (ou o outro extremo da mesma sequência no Chi — ex: ter 456m, chamar Chi no 3m usando 45m e descartar 6m no mesmo turno é ilegal!).',
      },
    ],
  },
  {
    id: 'five-block-theory',
    number: 2,
    title: 'A Teoria dos 5 Blocos (Eficiência Máxima)',
    subtitle: 'O segredo #1 que separa iniciantes de jogadores Tenhou Dan em menos de 1 semana.',
    readTimeMin: 7,
    level: 'Essencial',
    practiceTab: 'discard',
    sections: [
      {
        heading: '1. Uma Mão Vencedora Tem Exatamente 5 Blocos',
        body: 'Toda mão padrão tem 4 grupos (Mentsu) + 1 par (Jantai) = 5 blocos. Se sua mão tem 6 blocos (ex: 4 taatsus/grupos + 2 pares, ou 5 taatsus + 1 par), o 6º bloco está ROUBANDO espaço e atrapalhando sua velocidade! Sua missão nos primeiros turnos é identificar seus 5 melhores blocos e cortar o 6º bloco mais fraco (geralmente um penchan 1-2/8-9 ou kanchan 1-3/7-9).',
        tilesExample: '12m45m78p345s678s99p',
        tilesCaption: 'Aqui há 5 blocos limpos: [12m], [45m], [78p], [345s], [678s], [99p] = 6 blocos! Cortar 1m (o pior bloco: penchan 1-2) deixa 5 blocos fortes!',
        keyTip: 'Hierarquia de descarte no início: 1º Ventos sem valor -> 2º Dragões isolados (ou segure 1 turno se mão fraca) -> 3º Terminais 1/9 isolados -> 4º Peças 2/8 isoladas -> 5º Pior bloco excedente.',
      },
      {
        heading: '2. Por Que Ryanmen (Dois Lados) Vale Ouro?',
        body: 'Um bloco 45m aceita 3m e 6m (8 peças). Já um Penchan (12m -> só 3m) ou Kanchan (13m -> só 2m) aceita apenas 4 peças — METADE da chance! Chegar em Tenpai com espera Ryanmen também libera Pinfu (+1 Han) e dobra sua probabilidade de vencer a corrida de Riichi.',
        tilesExample: '45m12p79s',
        tilesCaption: '45m (8 peças: 3m/6m) é 2x mais forte que 12p (4 peças: só 3p) e 79s (4 peças: só 8s).',
      },
      {
        heading: '3. Regra de Ouro dos 3 Pares',
        body: 'Ter 1 par é ótimo (seu Jantai). Ter 2 pares é ótimo (dobra chance de completar uma trinca e dá flexibilidade). Ter 3 pares já começa a travar a mão — a menos que você esteja indo para Chiitoitsu (4+ pares) ou Toitoi! Geralmente, quebre o par mais conectado ou o pior par se já tiver 5 blocos.',
      },
    ],
  },
  {
    id: 'complex-shapes',
    number: 3,
    title: 'Formas Complexas que Todo Competidor Reconhece',
    subtitle: 'Pare de cortar peças valiosas sem querer! Domine Nakabukure, Ryankan, Nobetan e Sanmenchan.',
    readTimeMin: 7,
    level: 'Intermediário',
    practiceTab: 'waits',
    sections: [
      {
        heading: '1. Nakabukure (ex: 3445) & A Peça Flutuante Sagrada',
        body: 'Quando você tem 3445m, isso é uma sequência 345m + uma peça 4m "sobrando". NÃO corte esse 4m rápido demais! Ele transforma 2m, 3m, 4m, 5m e 6m em excelentes upgrades (vira par instantâneo ou duplo ryanmen!). Em geral, um 4 ou 5 flutuante conectado é muito mais valioso que um 1 ou 9 isolado.',
        tilesExample: '3445m',
        tilesCaption: '3445m: se comprar 4m forma 345 + 44 (par!); se comprar 3m ou 5m forma duplo ryanmen!',
      },
      {
        heading: '2. Ryankan (Duplo Kanchan: 246 ou 357)',
        body: 'Um bloco 357s aceita 4s OU 6s (8 peças, igual a um ryanmen!) para completar a sequência. E ainda melhor: se comprar 2s, vira 23 + 57; se comprar 8s, vira 35 + 78! Muito superior a um kanchan simples.',
        tilesExample: '357s',
        tilesCaption: '357s aceita 4s (4 cópias) e 6s (4 cópias) = 8 peças de aceitação!',
      },
      {
        heading: '3. Sanmenchan (23456) & Nobetan (2345)',
        body: '23456m em Tenpai espera TRÊS peças (1m, 4m e 7m = 12 cópias!). Já 2345m (Nobetan) em Tenpai espera 2m e 5m para formar o par (6 cópias vivas, pois já tem um 2m e um 5m na mão). E 33345m espera 2m, 3m, 5m e 6m (e até 4m se já houver par)!',
        tilesExample: '23456m33345p',
        tilesCaption: 'Treine no módulo "Esperas & Tenpai" (Modo Complexo e Chinitsu) até bater o olho e saber as esperas em 3 segundos!',
      },
    ],
  },
  {
    id: 'when-to-call',
    number: 4,
    title: 'Quando Abrir a Mão (Chi/Pon) vs Manter Fechada',
    subtitle: 'Abrir demais destrói seu valor e sua defesa. Abrir na hora certa ganha torneios!',
    readTimeMin: 6,
    level: 'Intermediário',
    practiceTab: 'discard',
    sections: [
      {
        heading: '1. O Custo Oculto de Abrir a Mão',
        body: 'Quando você faz Pon ou Chi, perde: (1) Riichi (+1 Han + Ippatsu + Uradora!), (2) Menzen Tsumo (+1 Han), (3) Pinfu (+1 Han), (4) 3 peças da sua mão para se defender caso alguém dê Riichi! Por isso, na dúvida, MANTENHA A MÃO FECHADA.',
        keyTip: 'Regra prática para torneio: só abra a mão se ela tiver VELOCIDADE (1-shanten ou Tenpai) + YAKU GARANTIDO + pelo menos 2000-3900 pontos (ou for para roubar o dealer / defender liderança no All-Last).',
      },
      {
        heading: '2. Os 4 Motivos Válidos Para Abrir (Naki)',
        body: '(A) Mão cara (3900+ ou Mangan garantido com Doras: ex Tanyao + 3 Doras ou Yakuhai + Honitsu). (B) Trinca de Yakuhai (Dragão ou seu Vento) em mão feia cheia de kanchans — ajuda a cruzar rápido antes dos oponentes. (C) Você é o Dealer (Oya) e quer manter o Renchan rápido com 2900+. (D) All-Last onde 1000 pontos garantem o 1º ou 2º lugar!',
        tilesExample: '234m55p67s0s77z',
        tilesCaption: 'Com par de Chun (77z) + 5s Vermelho (Aka) + Dora: dar Pon no Chun te coloca muito perto de 3900-7700 rápido!',
      },
    ],
  },
  {
    id: 'riichi-vs-dama',
    number: 5,
    title: 'Riichi vs Dama (Tenpai Silencioso)',
    subtitle: 'Na dúvida, dê RIICHI! Saiba os poucos casos em que vale ficar em Dama.',
    readTimeMin: 5,
    level: 'Intermediário',
    practiceTab: 'discard',
    sections: [
      {
        heading: '1. Por Que Dar Riichi Quase Sempre (85%+ das vezes)?',
        body: 'Riichi não vale só 1 Han! Ele desbloqueia Ippatsu (+1 Han), Uradora (média +0.5 Han) e força os 3 oponentes a pararem de atacar e fazerem Betaori, aumentando muito sua chance de vencer por Tsumo livre! Uma mão de 1300 vira 2600/5200/8000 com um único clique de Riichi.',
        keyTip: 'Regra de ouro: se sua mão fechada vale menos de 5200 (ou 7700) e não tem espera terrível no final do jogo, declare RIICHI imediatamente!',
      },
      {
        heading: '2. Quando Ficar em Dama (Não Declarar Riichi)?',
        body: '(1) Você JÁ tem Mangan (8000 / 12000 Dealer) garantido com Yaku (ex: Pinfu + Tanyao + 2 Doras + Iipeikou, ou Chinitsu) — dar Riichi só espanta os oponentes e te impede de defender! (2) All-Last em 1º lugar ou precisando de apenas 1000-2000 pontos (com Yaku) para vencer o jogo sem arriscar gastar 1000 pts do bastão. (3) Espera ruim (kanchan/penchan/tanki) muito cedo com muitos upgrades ótimos possíveis no próximo turno.',
      },
    ],
  },
  {
    id: 'defense-betaori',
    number: 6,
    title: 'Defesa Total (Betaori): Genbutsu, Kabe e Suji',
    subtitle: 'Em torneios, quem menos dá Deal-in quase sempre termina no pódio.',
    readTimeMin: 8,
    level: 'Essencial',
    practiceTab: 'defense',
    sections: [
      {
        heading: '1. A Hierarquia Oficial de Segurança (Decore!)',
        body: '1º GENBUTSU (100% seguro): peças no rio do oponente em Riichi OU descartadas por qualquer jogador APÓS o Riichi. 2º HONRAS COM 3 CÓPIAS VISÍVEIS (95%+ seguro — só perde para tanki raríssimo). 3º KABE / NO-CHANCE: quando todas as 4 cópias de uma peça estão visíveis, bloqueando sequências (ex: quatro 4m visíveis -> 1m, 2m e 3m não podem perder para ryanmen!). 4º SUJI DE TERMINAIS (1/9 quando 4/6 é Genbutsu). 5º HONRAS 1-KIRE (2 visíveis) e SUJI 2/8/3/7. 6º NUNCA corte Musuji 4/5/6 ou Dora se tiver opção segura!',
        tilesExample: '4m1m7m',
        tilesCaption: 'Pares Suji: 1-4-7, 2-5-8, 3-6-9. Se 4m é Genbutsu, então 1m e 7m NÃO podem perder para ryanmen (23m ou 56m), pois o oponente estaria em Furiten!',
        keyTip: 'Cuidado com a armadilha do Suji: se 1m é Genbutsu, 4m NÃO é totalmente seguro! Ele só é "Katasuji" (protegido contra 23m, mas ainda perde para 56m!). Para 4m ser Suji completo (Ryousuji), tanto 1m QUANTO 7m precisam ser Genbutsu.',
      },
      {
        heading: '2. Disciplina de Betaori',
        body: 'Quando decidir desistir (Fold), desista 100%! Destrua sua própria mão sem dó (corte pares/sequências seguras se preciso). O pior erro é fazer "meio fold" jogando uma peça arriscada só para tentar preservar uma mão morta de 2-shanten.',
      },
    ],
  },
  {
    id: 'push-fold',
    number: 7,
    title: 'Push vs Fold: A Matemática do Risco',
    subtitle: 'Quando vale a pena atacar contra um Riichi e quando correr imediatamente.',
    readTimeMin: 6,
    level: 'Torneio',
    practiceTab: 'defense',
    sections: [
      {
        heading: '1. A Matriz Simples de Push/Fold',
        body: 'Use 3 fatores: SEU SHANTEN, SEU VALOR e SUA ESPERA. • Se você está em 2-shanten ou pior -> FOLD (Betaori) 98% das vezes! • Se você está em 1-shanten -> só ataque se tiver mão de Mangan (8000+) com duas esperas boas (Ryanmen/Ryanmen); caso contrário, FOLD! • Se você está em TENPAI -> ataque (Push / Oikake Riichi) se tiver boa espera (ryanmen 6+ peças) OU valor 3900+, especialmente se você for o Dealer!',
        keyTip: 'Respeite o Dealer (Oya) em Riichi! Um deal-in para o Dealer custa 50% a mais (12000 no Mangan em vez de 8000) e ainda mantém o Dealer na próxima rodada.',
      },
      {
        heading: '2. O Poder do Mawashi-Uchi (Defesa Flexível)',
        body: 'Às vezes você está em 1-shanten com uma mão boa e tem uma peça 100% segura (Genbutsu) que mantém você em 1-shanten ou recua levemente para 2-shanten mantendo a chance de voltar ao jogo se comprar a peça certa. Isso se chama Mawashi-Uchi — o meio-termo inteligente entre Push cego e Fold total.',
      },
    ],
  },
  {
    id: 'tournament-strategy',
    number: 8,
    title: 'Táticas de Torneio: Placar, All-Last & Mentalidade',
    subtitle: 'Como converter técnica em resultado real nas mesas do torneio.',
    readTimeMin: 6,
    level: 'Torneio',
    practiceTab: 'match',
    sections: [
      {
        heading: '1. Regra de Ouro do Placar: Evitar 4º > Buscar 1º',
        body: 'Na maioria dos sistemas de torneio (EMA, WRC, Tenhou, Mahjong Soul), o Uma pune fortemente o 4º lugar (-15000 a -30000). Portanto, quando você já está em 1º ou 2º confortável nas rodadas finais, jogue ultra-seguro: feche mãos baratas rápidas (1000-2000) para gastar as rodadas e NUNCA empurre mãos fracas contra Riichi.',
      },
      {
        heading: '2. Checklist do All-Last (Última Rodada)',
        body: 'Antes do 1º descarte da última rodada, calcule mentalmente: (1) Quantos pontos faltam para ultrapassar quem está acima? (Lembre-se que Ron direto no rival dobra a diferença: 2000 pts tiram 4000 de diferença!). (2) Quantos pontos você tem de margem sobre quem está abaixo? (3) Se estiver em 4º atrás por 8000 pts, NÃO feche um Tanyao de 1000 pontos — busque Riichi + Dora / Honitsu / Mangan!',
        keyTip: 'No torneio presencial, respire fundo antes de cada descarte, confira o indicador de Dora logo que a mão começar e conte sempre os 13/14 tiles para evitar mão curta (Shouhai) ou longa (Tahai)!',
      },
    ],
  },
];

export interface YakuReference {
  id: string;
  nameJp: string;
  namePt: string;
  closedHan: number | string;
  openHan: number | string; // 0 se só fechada
  frequency: 'Muito Comum' | 'Comum' | 'Situacional' | 'Raro / Yakuman';
  description: string;
  exampleTiles: string;
  pitfall?: string;
}

export const YAKU_CATALOG: YakuReference[] = [
  {
    id: 'riichi',
    nameJp: 'Riichi',
    namePt: 'Declaração de Tenpai Fechado',
    closedHan: 1,
    openHan: 0,
    frequency: 'Muito Comum',
    description: 'Estar em Tenpai com a mão fechada (sem Chi/Pon/Kan aberto) e apostar 1000 pontos. Libera Ippatsu e Uradora!',
    exampleTiles: '234m567p345s678s99m',
    pitfall: 'Não pode trocar a estrutura da mão após declarar Riichi.',
  },
  {
    id: 'tanyao',
    nameJp: 'Tanyao',
    namePt: 'Todos Simples (2 a 8)',
    closedHan: 1,
    openHan: 1,
    frequency: 'Muito Comum',
    description: 'Nenhuma peça Terminal (1 ou 9) e nenhuma Honra (Ventos/Dragões) na mão inteira.',
    exampleTiles: '234m456m345p678s55p',
    pitfall: 'Um único 1, 9 ou honra destrói o Tanyao! (Regra Kuitan aberta vale em quase todos os torneios modernos).',
  },
  {
    id: 'pinfu',
    nameJp: 'Pinfu',
    namePt: 'Mão de 4 Sequências + Ryanmen',
    closedHan: 1,
    openHan: 0,
    frequency: 'Muito Comum',
    description: 'Mão fechada com 4 sequências (sem trincas), par que NÃO seja yakuhai, e espera de dois lados (Ryanmen).',
    exampleTiles: '123m456m234p678s33p',
    pitfall: 'Par do seu Vento, Vento da Rodada ou Dragão anula Pinfu. Espera Kanchan/Penchan/Tanki também anula!',
  },
  {
    id: 'yakuhai',
    nameJp: 'Yakuhai',
    namePt: 'Trinca de Dragão ou Vento de Valor',
    closedHan: 1,
    openHan: 1,
    frequency: 'Muito Comum',
    description: 'Trinca/Kan de qualquer Dragão (白, 發, 中), do Vento da Rodada ou do seu Vento de Assento. Trinca do seu Vento quando coincide com o da Rodada vale 2 Han!',
    exampleTiles: '234m567p678s777z22m',
    pitfall: 'Trinca de um vento que NÃO é seu assento nem da rodada (ex: Oeste na rodada Leste sendo Sul) vale 0 Han!',
  },
  {
    id: 'menzen_tsumo',
    nameJp: 'Menzen Tsumo',
    namePt: 'Tsumo de Mão Fechada',
    closedHan: 1,
    openHan: 0,
    frequency: 'Muito Comum',
    description: 'Comprar a peça vencedora da muralha com a mão totalmente fechada.',
    exampleTiles: '123m456p789s234s88p',
  },
  {
    id: 'iipeikou',
    nameJp: 'Iipeikou',
    namePt: 'Sequência Dupla Idêntica',
    closedHan: 1,
    openHan: 0,
    frequency: 'Comum',
    description: 'Duas sequências exatamente iguais no mesmo naipe (ex: 234m + 234m), apenas com mão fechada.',
    exampleTiles: '223344m567p678s99p',
    pitfall: 'Se abrir qualquer meld, você perde o Iipeikou!',
  },
  {
    id: 'ippatsu',
    nameJp: 'Ippatsu',
    namePt: 'Vitória em 1 Volta Após Riichi',
    closedHan: 1,
    openHan: 0,
    frequency: 'Comum',
    description: 'Vencer (Ron ou Tsumo) antes da sua próxima compra após o Riichi, sem ninguém chamar Chi/Pon/Kan no meio.',
    exampleTiles: '234m567p345s678s44m',
  },
  {
    id: 'chiitoitsu',
    nameJp: 'Chiitoitsu',
    namePt: 'Sete Pares Distintos',
    closedHan: 2,
    openHan: 0,
    frequency: 'Comum',
    description: '7 pares diferentes em mão fechada. Sempre vale exatamente 25 Fu!',
    exampleTiles: '11m44m77p99p22s66s55z',
    pitfall: '4 peças iguais NÃO contam como 2 pares no Chiitoitsu!',
  },
  {
    id: 'toitoi',
    nameJp: 'Toitoi',
    namePt: 'Todas Trincas',
    closedHan: 2,
    openHan: 2,
    frequency: 'Comum',
    description: 'Todos os 4 grupos são trincas ou Kans (nenhuma sequência). Combina muito bem com Yakuhai e Honitsu!',
    exampleTiles: '222m666p888s555z33m',
  },
  {
    id: 'sanshoku_doujun',
    nameJp: 'Sanshoku Doujun',
    namePt: 'Mesma Sequência nos 3 Naipes',
    closedHan: 2,
    openHan: 1,
    frequency: 'Comum',
    description: 'Exatamente a mesma sequência numérica em Manzu, Pinzu e Souzu (ex: 345m + 345p + 345s).',
    exampleTiles: '345m345p345s789p22s',
  },
  {
    id: 'iittsu',
    nameJp: 'Ikkitsuukan (Iittsu)',
    namePt: 'Reta Completa 1 a 9',
    closedHan: 2,
    openHan: 1,
    frequency: 'Comum',
    description: 'Sequências 123 + 456 + 789 no mesmo naipe.',
    exampleTiles: '123p456p789p456m88s',
  },
  {
    id: 'sanankou',
    nameJp: 'Sanankou',
    namePt: 'Três Trincas Fechadas',
    closedHan: 2,
    openHan: 2,
    frequency: 'Situacional',
    description: '3 trincas/kans formados na mão fechada (a 4ª formação pode até ser aberta!).',
    exampleTiles: '222m555p999s345m77p',
    pitfall: 'Se você completar a 3ª trinca por RON (espera shanpon), ela conta como aberta e NÃO dá Sanankou!',
  },
  {
    id: 'chanta',
    nameJp: 'Chanta',
    namePt: 'Terminal ou Honra em Todos os Blocos',
    closedHan: 2,
    openHan: 1,
    frequency: 'Situacional',
    description: 'Cada um dos 4 grupos e o par contêm pelo menos um 1, 9 ou Honra (com pelo menos 1 sequência).',
    exampleTiles: '123m789p123s666z99m',
  },
  {
    id: 'honitsu',
    nameJp: 'Honitsu',
    namePt: 'Meio Naipe (1 Naipe + Honras)',
    closedHan: 3,
    openHan: 2,
    frequency: 'Comum',
    description: 'Toda a mão composta por apenas 1 naipe numérico + peças de Honra. Excelente para construir mãos de Mangan!',
    exampleTiles: '123s456s789s555z11z',
  },
  {
    id: 'junchan',
    nameJp: 'Junchan',
    namePt: 'Terminal em Todos os Blocos (sem Honras)',
    closedHan: 3,
    openHan: 2,
    frequency: 'Situacional',
    description: 'Igual ao Chanta, mas SEM nenhuma honra — apenas terminais 1 e 9 em todos os grupos e no par.',
    exampleTiles: '123m789m123p789s11s',
  },
  {
    id: 'ryanpeikou',
    nameJp: 'Ryanpeikou',
    namePt: 'Duas Sequências Duplas',
    closedHan: 3,
    openHan: 0,
    frequency: 'Situacional',
    description: 'Dois pares de sequências idênticas em mão fechada (não acumula com Chiitoitsu — sempre escolhe Ryanpeikou por valer 3 Han!).',
    exampleTiles: '223344m556677p88s',
  },
  {
    id: 'honroutou',
    nameJp: 'Honroutou',
    namePt: 'Apenas Terminais e Honras',
    closedHan: 2,
    openHan: 2,
    frequency: 'Situacional',
    description: 'Todas as 14 peças são 1, 9 ou Honras. Sempre combina com Toitoi ou Chiitoitsu (mínimo 4 Han!).',
    exampleTiles: '111m999p111s555z22z',
  },
  {
    id: 'shousangen',
    nameJp: 'Shousangen',
    namePt: 'Três Pequenos Dragões',
    closedHan: 2,
    openHan: 2,
    frequency: 'Situacional',
    description: '2 trincas de dragão + 1 par do 3º dragão. Somado aos 2 Yakuhais, garante no mínimo 4 Han!',
    exampleTiles: '234m567p555z666z77z',
  },
  {
    id: 'chinitsu',
    nameJp: 'Chinitsu',
    namePt: 'Naipe Puro (Apenas 1 Naipe)',
    closedHan: 6,
    openHan: 5,
    frequency: 'Situacional',
    description: 'Todas as 14 peças de um único naipe numérico, sem honras. Mangan automático aberto, Haneman+ fechado!',
    exampleTiles: '123m234m456m789m55m',
  },
  {
    id: 'kokushi',
    nameJp: 'Kokushi Musou',
    namePt: 'Treze Órfãos (Yakuman)',
    closedHan: 'Yakuman',
    openHan: 0,
    frequency: 'Raro / Yakuman',
    description: 'Uma cópia de cada um dos 13 Terminais e Honras (1m,9m,1p,9p,1s,9s,E,S,W,N,白,發,中) + 1 par de qualquer um deles.',
    exampleTiles: '19m19p19s12345677z',
  },
  {
    id: 'daisangen',
    nameJp: 'Daisangen',
    namePt: 'Três Grandes Dragões (Yakuman)',
    closedHan: 'Yakuman',
    openHan: 'Yakuman',
    frequency: 'Raro / Yakuman',
    description: 'Trincas/Kans dos 3 Dragões (Branco, Verde e Vermelho). Pode ser aberta!',
    exampleTiles: '234m55p555z666z777z',
  },
  {
    id: 'suuankou',
    nameJp: 'Suuankou',
    namePt: 'Quatro Trincas Fechadas (Yakuman)',
    closedHan: 'Yakuman',
    openHan: 0,
    frequency: 'Raro / Yakuman',
    description: '4 trincas fechadas (se em espera shanpon, precisa vencer por Tsumo; se em espera tanki, vence até por Ron!).',
    exampleTiles: '222m555p888s111z99m',
  },
];

export interface WwydScenario {
  id: string;
  title: string;
  contextPt: string;
  handNotation: string; // 14 peças
  doraIndicator: string; // ex '4m'
  turn: number;
  seatWind: string;
  roundWind: string;
  bestDiscards: string[]; // ex ['1m']
  acceptableDiscards?: string[];
  explanationPt: string;
  conceptTag: string;
}

export const WWYD_SCENARIOS: WwydScenario[] = [
  {
    id: 'wwyd-1',
    title: 'Excesso de 6 Blocos: Qual Cortar?',
    contextPt: 'Turno 5, Rodada Leste 1, Assento Sul. Mão fechada, sem ameaças na mesa.',
    handNotation: '12m45m78p234s678s55p',
    doraIndicator: '3s',
    turn: 5,
    seatWind: 'Sul',
    roundWind: 'Leste',
    bestDiscards: ['1m'],
    acceptableDiscards: ['2m'],
    explanationPt:
      'Você tem 6 blocos: [12m], [45m], [78p], [234s], [678s] e o par [55p]. Como uma mão completa usa só 5 blocos, o penchan [12m] é disparado o mais fraco (só aceita 3m) e ainda te impede de fazer Tanyao! Cortar 1m (e depois 2m) mantém 5 blocos perfeitos com dois ryanmens (45m e 78p), Tanyao + Pinfu + Dora (4s)!',
    conceptTag: 'Teoria dos 5 Blocos',
  },
  {
    id: 'wwyd-2',
    title: 'Preservar a Dora & Tanyao (Mão Sem Par)',
    contextPt: 'Turno 6, 1-shanten sem par definido. O indicador é 4p -> Dora é 5p!',
    handNotation: '234m678m345p56p789s',
    doraIndicator: '4p',
    turn: 6,
    seatWind: 'Oeste',
    roundWind: 'Leste',
    bestDiscards: ['9s'],
    explanationPt:
      'Você tem 3 sequências prontas (234m, 678m, 345p) + 56p (contendo a Dora 5p!) + 789s sem par. Cortar 9s libera a mão para Tanyao mantendo 34556p + 78s em 1-shanten com altíssima aceitação (qualquer 4p, 5p, 6p, 7p, 6s, 7s ou 8s coloca em Tenpai com Dora e potencial Tanyao + Pinfu!).',
    conceptTag: 'Preservar Dora & Tanyao',
  },
  {
    id: 'wwyd-3',
    title: 'A Magia do Nakabukure & Double East',
    contextPt: 'Turno 4, você é o Dealer (Vento Leste) na Rodada Leste 1!',
    handNotation: '3445m23p567p678s9s1z',
    doraIndicator: '8m',
    turn: 4,
    seatWind: 'Leste',
    roundWind: 'Leste',
    bestDiscards: ['9s'],
    acceptableDiscards: ['1z'],
    explanationPt:
      'Como você é Dealer na Rodada Leste, o 1z (Leste) é DOUBLE EAST (vale 2 Han se virar trinca!). Já o 9s está pendurado em 6789s e quebra Tanyao, enquanto 3445m é um Nakabukure valioso (não corte o 4m!). Descartar 9s preserva tanto o potencial explosivo do Leste quanto a flexibilidade do 3445m.',
    conceptTag: 'Valor do Double East',
  },
  {
    id: 'wwyd-4',
    title: 'Quebrando o 3º Par (Gestão de Pares)',
    contextPt: 'Turno 7, 1-shanten com 3 pares (55m, 77p, 88s). Qual par reduzir?',
    handNotation: '234m55m34p77p567s88s',
    doraIndicator: '1m',
    turn: 7,
    seatWind: 'Sul',
    roundWind: 'Leste',
    bestDiscards: ['8s'],
    acceptableDiscards: ['7p'],
    explanationPt:
      'Com 3 pares em 1-shanten, devemos manter 2 pares ou quebrar o menos conectado. O par 55m está colado em 234m (23455m vira excelente forma se comprar 2m ou 5m!). Já 88s é o mais próximo da borda (e mais fácil de segurar/cortar). Cortar 8s ou 7p mantém 1-shanten forte com ryanmen 34p e Tanyao garantido.',
    conceptTag: 'Gestão de 3 Pares',
  },
  {
    id: 'wwyd-5',
    title: 'Enxergando o Sanmenchan Escondido (11 Esperas!)',
    contextPt: 'Turno 9, Rodada Leste 2. Você está em Tenpai! Não desperdice suas esperas!',
    handNotation: '234m456p234556s88p',
    doraIndicator: '9p',
    turn: 9,
    seatWind: 'Norte',
    roundWind: 'Leste',
    bestDiscards: ['5s'],
    explanationPt:
      'Clássico de torneio! Olhe o bloco 234556s: se você cortar o 5s sobrando, fica com 23456s — um SANMENCHAN puro esperando 1s, 4s e 7s (11 cópias vivas + Pinfu + Riichi)! Jogadores menos atentos cortam 2s ou 6s e reduzem drasticamente sua chance de vencer.',
    conceptTag: 'Sanmenchan (Espera Tripla)',
  },
  {
    id: 'wwyd-6',
    title: 'Buscando Sanshoku Doujun (+2 Han)',
    contextPt: 'Turno 6, você tem uma mão muito limpa. Como maximizar valor e velocidade?',
    handNotation: '234m234p23s678s55p9s',
    doraIndicator: '1p',
    turn: 6,
    seatWind: 'Sul',
    roundWind: 'Leste',
    bestDiscards: ['9s'],
    explanationPt:
      'Cortar 9s coloca a mão em TENPAI imediato esperando 1s e 4s (ryanmen, 8 peças, Pinfu + Riichi)! E o grande prêmio: se vier 4s, você fecha SANSHOKU DOUJUN (234m + 234p + 234s = +2 Han) + Tanyao (+1 Han), transformando um Riichi simples em Mangan!',
    conceptTag: 'Sanshoku & Takame',
  },
  {
    id: 'wwyd-7',
    title: 'Tenpai com Ikkitsuukan (Reta 1 a 9)',
    contextPt: 'Turno 8, mão fechada. O indicador de Dora é 8m (Dora = 9m).',
    handNotation: '123p45p789p234m66s9m',
    doraIndicator: '8m',
    turn: 8,
    seatWind: 'Oeste',
    roundWind: 'Leste',
    bestDiscards: ['9m'],
    explanationPt:
      'Mesmo que 9m seja a Dora, segurar uma Dora isolada atrasa seu Tenpai! Cortando 9m você entra em Tenpai imediato de ryanmen (3p e 6p, 8 peças) com Pinfu + Riichi — e comprando 6p você ainda leva Ikkitsuukan (123+456+789p = +2 Han)! Velocidade + Tenpai Ryanmen quase sempre vence segurar 1 Dora isolada.',
    conceptTag: 'Velocidade vs Dora Isolada',
  },
  {
    id: 'wwyd-8',
    title: 'Fugindo do Furiten para Poder Dar Ron!',
    contextPt: 'Turno 10. ATENÇÃO: você JÁ descartou um 8s no turno 2! Você precisa de um Tenpai limpo (sem Furiten).',
    handNotation: '234m456p88m345667s',
    doraIndicator: '1m',
    turn: 10,
    seatWind: 'Sul',
    roundWind: 'Leste',
    bestDiscards: ['7s'],
    explanationPt:
      'Armadilha mortal de torneio! Se você cortar 6s (para 34567s esperando 2s-5s-8s) ou cortar 3s (para 45667s esperando 5s-8s), como 8s está no seu rio, você entra em FURITEN TOTAL (não pode dar Ron nem no 2s ou 5s!). Cortando 7s, fica com 345s + 66s + 88m (espera Shanpon em 6s e 8m) — 100% livre de Furiten, com Tanyao + Riichi!',
    conceptTag: 'Evitar Furiten',
  },
  {
    id: 'wwyd-9',
    title: 'Pivotando para Honitsu (Mão Explosiva!)',
    contextPt: 'Turno 4, Assento Leste. Dois pares de dragões e 8 peças de Pinzu!',
    handNotation: '123p45p789p55z66z3m7z',
    doraIndicator: '2s',
    turn: 4,
    seatWind: 'Leste',
    roundWind: 'Leste',
    bestDiscards: ['3m'],
    explanationPt:
      'Aqui o valor manda! Você está a 1 passo de um Honitsu gigantesco (Pinzu + Dragões = 3 Han fechado / 2 Han aberto + Yakuhai + chance de Shousangen/Daisangen!). Cortar o único Manzu solto (3m) purifica a mão para Honitsu e te permite dar Pon em Haku (5z) ou Hatsu (6z) para um Mangan/Haneman velocíssimo!',
    conceptTag: 'Honitsu & Valor de Mão',
  },
  {
    id: 'wwyd-10',
    title: 'Riichi Imediato vs Segurar Dragão Isolado',
    contextPt: 'Turno 7, Rodada Leste 3. Ninguém declarou Riichi ainda.',
    handNotation: '123m456p678s23s88p7z',
    doraIndicator: '5p',
    turn: 7,
    seatWind: 'Norte',
    roundWind: 'Leste',
    bestDiscards: ['7z'],
    explanationPt:
      'Sem hesitar: corte o Dragão Vermelho (7z) e declare RIICHI! Você entra em Tenpai de espera Ryanmen (1s e 4s, 8 peças) com Pinfu + Dora (6p) + Riichi = no mínimo 3900-7700 pontos (e Mangan fácil no Tsumo/Ippatsu/Uradora!). Nunca adie um Tenpai Ryanmen bom por causa de uma honra isolada.',
    conceptTag: 'Riichi Imediato',
  },
];
