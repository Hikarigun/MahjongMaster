export type GlossaryCategory =
  | 'basico'
  | 'formas'
  | 'chamadas'
  | 'defesa'
  | 'pontuacao'
  | 'mesa';

export interface GlossaryTerm {
  id: string;
  term: string;
  jp?: string;
  category: GlossaryCategory;
  shortMeaning: string;
  detailedExplanation: string;
  exampleTiles?: string;
  exampleNote?: string;
  relatedTerms?: string[];
}

export const GLOSSARY_CATEGORIES: Array<{ id: GlossaryCategory | 'all'; label: string }> = [
  { id: 'all', label: 'Todos' },
  { id: 'basico', label: 'Essenciais' },
  { id: 'formas', label: 'Formas & Esperas' },
  { id: 'chamadas', label: 'Chamadas & Regras' },
  { id: 'defesa', label: 'Defesa & Leitura' },
  { id: 'pontuacao', label: 'Pontuação & Torneio' },
  { id: 'mesa', label: 'Mesa & Peças' },
];

export const GLOSSARY_TERMS: GlossaryTerm[] = [
  // === ESSENCIAIS ===
  {
    id: 'yaku',
    term: 'Yaku',
    jp: '役',
    category: 'basico',
    shortMeaning: 'Padrão vencedor obrigatório para poder ganhar uma mão.',
    detailedExplanation:
      'No Riichi Mahjong, não basta montar 4 grupos + 1 par: sua mão precisa satisfazer pelo menos 1 Yaku (como Riichi, Tanyao, Pinfu, Yakuhai, etc.). Sem Yaku, você não pode declarar Tsumo nem Ron. Atenção: Dora dá pontos extras, mas NÃO é Yaku!',
    relatedTerms: ['Dora', 'Han', 'Riichi'],
  },
  {
    id: 'tenpai',
    term: 'Tenpai',
    jp: '聴牌',
    category: 'basico',
    shortMeaning: 'Faltar exatamente 1 peça para completar e vencer a mão (0-shanten).',
    detailedExplanation:
      'Quando você está em Tenpai, significa que a sua mão de 13 peças só precisa de mais 1 peça específica (ou várias) para vencer. Em empates (Ryukyoku), jogadores em Tenpai recebem pontos dos jogadores em Noten.',
    exampleTiles: '234m567p678s45m99p',
    exampleNote: 'Esta mão está em Tenpai esperando 3m ou 6m.',
    relatedTerms: ['Noten', 'Shanten', 'Riichi'],
  },
  {
    id: 'noten',
    term: 'Noten',
    jp: 'ノーテン',
    category: 'basico',
    shortMeaning: 'Não estar em Tenpai (faltam 2 ou mais peças para completar a mão).',
    detailedExplanation:
      'O oposto de Tenpai. Se a muralha acabar (Ryukyoku), os jogadores em Noten pagam um total de 3.000 pontos divididos entre os jogadores em Tenpai.',
    relatedTerms: ['Tenpai', 'Ryukyoku'],
  },
  {
    id: 'shanten',
    term: 'Shanten',
    jp: '向聴',
    category: 'basico',
    shortMeaning: 'Número mínimo de trocas/compras necessárias para chegar em Tenpai.',
    detailedExplanation:
      'É a distância da sua mão até ficar pronta: 3-shanten (longe), 2-shanten (em construção), 1-shanten / Iishanten (a 1 peça de Tenpai), 0-shanten (Tenpai!), -1 (mão completa / Agari). Quanto menor o Shanten, mais perto da vitória você está.',
    relatedTerms: ['Tenpai', 'Ukeire'],
  },
  {
    id: 'ukeire',
    term: 'Ukeire (Aceitação)',
    jp: '受け入れ',
    category: 'basico',
    shortMeaning: 'Quantidade total de peças restantes na muralha que melhoram o seu Shanten.',
    detailedExplanation:
      'Mede a velocidade e eficiência da sua mão. Se descartar uma peça deixa você com 24 peças úteis (Ukeire = 24) e outro descarte deixa com 14, o primeiro descarte avança sua mão quase 2x mais rápido!',
    relatedTerms: ['Shanten', 'Teoria dos 5 Blocos'],
  },
  {
    id: 'agari',
    term: 'Agari',
    jp: '和了',
    category: 'basico',
    shortMeaning: 'Vitória — completar a mão (seja por Tsumo ou por Ron).',
    detailedExplanation:
      'Qualquer vitória válida com pelo menos 1 Yaku. Também dá nome ao conceito de encerrar uma rodada vencendo.',
    relatedTerms: ['Tsumo', 'Ron', 'Yaku'],
  },
  {
    id: 'tsumo',
    term: 'Tsumo',
    jp: '自摸',
    category: 'basico',
    shortMeaning: 'Vencer comprando a peça vencedora diretamente da muralha.',
    detailedExplanation:
      'Quando você mesmo puxa a peça que fecha sua mão. Todos os outros 3 jogadores dividem o pagamento. Se sua mão estiver totalmente fechada (Menzen), vencer por Tsumo ainda garante o Yaku "Menzen Tsumo" (+1 Han)!',
    relatedTerms: ['Ron', 'Menzen'],
  },
  {
    id: 'ron',
    term: 'Ron',
    jp: 'ロン',
    category: 'basico',
    shortMeaning: 'Vencer roubando a peça vencedora descartada por um oponente.',
    detailedExplanation:
      'Quando outro jogador descarta a peça que fecha a sua mão (e você tem pelo menos 1 Yaku e NÃO está em Furiten). Apenas o jogador que descartou (deu Deal-in) paga a pontuação inteira!',
    relatedTerms: ['Tsumo', 'Furiten', 'Deal-in'],
  },
  {
    id: 'furiten',
    term: 'Furiten',
    jp: '振聴',
    category: 'basico',
    shortMeaning: 'Restrição que PROÍBE vencer por Ron (você só pode vencer por Tsumo).',
    detailedExplanation:
      'Existem 3 tipos: (1) Permanente: qualquer UMA das suas peças de espera já está no seu próprio rio de descartes. (2) Temporário: alguém descartou sua vitória e você deixou passar (dura até sua próxima compra). (3) Pós-Riichi: após declarar Riichi, se você deixar passar sua peça vencedora, fica em Furiten até o fim da rodada. Declarar Ron em Furiten em torneio presencial é falta grave (Chombo)!',
    relatedTerms: ['Ron', 'Chombo', 'Genbutsu'],
  },
  {
    id: 'dora',
    term: 'Dora',
    jp: 'ドラ',
    category: 'basico',
    shortMeaning: 'Peça bônus que vale +1 Han extra cada cópia na mão vencedora.',
    detailedExplanation:
      'A Dora é sempre a peça SEGUINTE ao "Indicador de Dora" virado na muralha morta (ex: indicador 4m → Dora é 5m; indicador 9m → Dora é 1m; Norte → Leste; Vermelho → Branco). Regra crucial: Dora aumenta muito os pontos, mas NÃO conta como Yaku!',
    exampleTiles: '4m5m',
    exampleNote: 'Se 4m é o Indicador na mesa, cada 5m na sua mão vale +1 Han de Dora.',
    relatedTerms: ['Aka-Dora', 'Uradora', 'Yaku'],
  },
  {
    id: 'aka-dora',
    term: 'Aka-Dora (Red 5)',
    jp: '赤ドラ',
    category: 'basico',
    shortMeaning: 'Os cincos vermelhos (5m, 5p, 5s) que valem automaticamente +1 Han de Dora.',
    detailedExplanation:
      'Em regras modernas (Mahjong Soul, Tenhou, WRC), existe uma cópia vermelha de 5m, 5p e 5s. Ela conta como um 5 normal para sequências/trincas e dá +1 Han de bônus (acumula se o 5 também for a Dora do indicador!). Em torneios EMA tradicionais não se usam Red 5s.',
    exampleTiles: '0m0p0s',
    exampleNote: 'Os três cincos vermelhos (Aka-Dora).',
    relatedTerms: ['Dora', 'Uradora'],
  },
  {
    id: 'uradora',
    term: 'Uradora',
    jp: '裏ドラ',
    category: 'basico',
    shortMeaning: 'Dora secreta revelada embaixo do indicador apenas se você venceu com Riichi.',
    detailedExplanation:
      'Fica virada para baixo na muralha morta. Só é revelada quando um jogador em Riichi vence a mão, podendo transformar um Riichi barato em Mangan ou Haneman instantaneamente!',
    relatedTerms: ['Dora', 'Riichi'],
  },

  // === FORMAS & ESPERAS ===
  {
    id: 'mentsu',
    term: 'Mentsu',
    jp: '面子',
    category: 'formas',
    shortMeaning: 'Um grupo completo de 3 peças (sequência, trinca ou quadra/Kan).',
    detailedExplanation:
      'Uma mão padrão de Mahjong precisa de 4 Mentsu + 1 par (Jantai). Um Mentsu pode ser uma sequência (Shuntsu, ex: 345m), uma trinca (Koutsu, ex: 777p) ou uma quadra (Kantsu, ex: 2222s).',
    exampleTiles: '345m777p',
    exampleNote: 'Um Shuntsu (345m) e um Koutsu (777p).',
    relatedTerms: ['Shuntsu', 'Koutsu', 'Jantai', 'Taatsu'],
  },
  {
    id: 'shuntsu',
    term: 'Shuntsu',
    jp: '順子',
    category: 'formas',
    shortMeaning: 'Sequência de 3 peças consecutivas do mesmo naipe (ex: 4-5-6 de Pinzu).',
    detailedExplanation:
      'Só pode ser formada por peças numéricas (Manzu, Pinzu, Souzu). Honras (Ventos e Dragões) nunca formam sequências, e 9 não liga com 1 (8-9-1 não existe!).',
    exampleTiles: '456p',
    relatedTerms: ['Mentsu', 'Koutsu'],
  },
  {
    id: 'koutsu',
    term: 'Koutsu',
    jp: '刻子',
    category: 'formas',
    shortMeaning: 'Trinca de 3 peças idênticas (ex: 8-8-8s ou três Dragões Vermelhos).',
    detailedExplanation:
      'Pode ser fechada (Ankou — formada na mão, dá mais Fu!) ou aberta (Minkou — formada chamando Pon).',
    exampleTiles: '777z',
    relatedTerms: ['Mentsu', 'Shuntsu', 'Pon'],
  },
  {
    id: 'jantai',
    term: 'Jantai (Atama / Cabeça)',
    jp: '雀頭',
    category: 'formas',
    shortMeaning: 'O par de 2 peças iguais obrigatório para completar a mão.',
    detailedExplanation:
      'Toda mão padrão exige exatamente 4 grupos (Mentsu) + 1 par (Jantai). Muitas vezes os jogadores chamam o par de "cabeça" (Atama).',
    exampleTiles: '55m',
    relatedTerms: ['Mentsu', 'Tanki'],
  },
  {
    id: 'taatsu',
    term: 'Taatsu (Proto-sequência)',
    jp: '搭子',
    category: 'formas',
    shortMeaning: 'Bloco incompleto de 2 peças esperando a 3ª para virar sequência.',
    detailedExplanation:
      'Pode ser um Ryanmen (dois lados, ex: 45m), Kanchan (meio, ex: 46m) ou Penchan (borda, ex: 12m ou 89m).',
    exampleTiles: '45m46p12s',
    exampleNote: 'Ryanmen (45m), Kanchan (46p) e Penchan (12s).',
    relatedTerms: ['Ryanmen', 'Kanchan', 'Penchan'],
  },
  {
    id: 'ryanmen',
    term: 'Ryanmen',
    jp: '両面',
    category: 'formas',
    shortMeaning: 'Espera aberta de dois lados (ex: 45 esperando 3 ou 6). A melhor espera básica!',
    detailedExplanation:
      'Aceita 2 tipos diferentes de peças (até 8 cópias!), sendo 2x melhor que Kanchan ou Penchan. É requisito obrigatório para o Yaku Pinfu.',
    exampleTiles: '45m',
    exampleNote: '45m espera tanto 3m quanto 6m (8 peças possíveis!).',
    relatedTerms: ['Kanchan', 'Penchan', 'Sanmenchan'],
  },
  {
    id: 'kanchan',
    term: 'Kanchan',
    jp: '嵌張',
    category: 'formas',
    shortMeaning: 'Espera fechada pela peça do meio (ex: 35 esperando apenas o 4).',
    detailedExplanation:
      'Aceita apenas 1 tipo de peça (máximo 4 cópias). Por ser mais difícil de acertar, dá +2 Fu extras na pontuação se você vencer nela, mas anula o Yaku Pinfu.',
    exampleTiles: '35p',
    exampleNote: '35p espera apenas o 4p.',
    relatedTerms: ['Ryanmen', 'Penchan', 'Ryankan'],
  },
  {
    id: 'penchan',
    term: 'Penchan',
    jp: '辺張',
    category: 'formas',
    shortMeaning: 'Espera de borda: 1-2 esperando 3, ou 8-9 esperando 7.',
    detailedExplanation:
      'A forma básica mais fraca porque não pode se expandir para a borda (não existe 0 nem 10!). Assim como o Kanchan, dá +2 Fu se vencer nela e anula Pinfu.',
    exampleTiles: '12s89m',
    exampleNote: '12s espera só 3s; 89m espera só 7m.',
    relatedTerms: ['Ryanmen', 'Kanchan'],
  },
  {
    id: 'shanpon',
    term: 'Shanpon (Espera Dupla de Pares)',
    jp: '双碰',
    category: 'formas',
    shortMeaning: 'Ter dois pares em Tenpai esperando completar qualquer um deles em trinca.',
    detailedExplanation:
      'Aceita até 4 cópias (2 de cada par). Não dá Fu de espera, mas a trinca formada dá Fu de grupo! Cuidado: se completar uma trinca por Ron em Shanpon, ela conta como trinca ABERTA (não conta para Sanankou/Suuankou).',
    exampleTiles: '44m77z',
    exampleNote: 'Espera 4m ou 7z (Dragão Vermelho) para formar trinca, enquanto o outro fica como par.',
    relatedTerms: ['Tanki', 'Ryanmen'],
  },
  {
    id: 'tanki',
    term: 'Tanki',
    jp: '単騎',
    category: 'formas',
    shortMeaning: 'Espera de uma peça solta para formar o par (Jantai).',
    detailedExplanation:
      'Você já tem os 4 grupos prontos e uma única peça esperando seu par (máximo 3 cópias vivas). Dá +2 Fu extras na pontuação. Todo Chiitoitsu (7 pares) termina em espera Tanki!',
    exampleTiles: '6z',
    exampleNote: 'Apenas esperando outro 6z (Dragão Verde) para fechar o par.',
    relatedTerms: ['Jantai', 'Nobetan', 'Jigoku Tanki'],
  },
  {
    id: 'sanmenchan',
    term: 'Sanmenchan',
    jp: '三面張',
    category: 'formas',
    shortMeaning: 'Espera tripla em 3 peças diferentes (ex: 23456 esperando 1, 4 ou 7).',
    detailedExplanation:
      'Uma das formas mais fortes do jogo! Com 23456m, você espera 1m, 4m e 7m — até 11 cópias vencedoras, e ainda conta como espera Ryanmen válida para Pinfu!',
    exampleTiles: '23456m',
    exampleNote: '23456m espera 1m, 4m e 7m!',
    relatedTerms: ['Ryanmen', 'Nobetan'],
  },
  {
    id: 'nobetan',
    term: 'Nobetan',
    jp: '延べ単',
    category: 'formas',
    shortMeaning: 'Quatro peças seguidas (ex: 2345) esperando qualquer uma das pontas para par.',
    detailedExplanation:
      'É um Tanki duplo! Em 2345p, você espera 2p (22 + 345) ou 5p (234 + 55), totalizando 6 cópias vivas. Atenção: por ser espera de par (Tanki), NÃO dá Pinfu, mas dá +2 Fu!',
    exampleTiles: '2345p',
    exampleNote: 'Espera 2p ou 5p para fechar o par.',
    relatedTerms: ['Tanki', 'Sanmenchan'],
  },
  {
    id: 'nakabukure',
    term: 'Nakabukure',
    jp: '中膨れ',
    category: 'formas',
    shortMeaning: 'Forma de 4 peças com o meio duplicado (ex: 3445). Muito flexível!',
    detailedExplanation:
      'Parece uma sequência 345 + um 4 sobrando, mas esse 4 central é super valioso: qualquer compra de 2, 3, 4, 5 ou 6 cria excelentes upgrades (par imediato ou duplo ryanmen!). Evite cortar o meio cedo.',
    exampleTiles: '3445s',
    relatedTerms: ['Ryankan', 'Ukeire'],
  },
  {
    id: 'ryankan',
    term: 'Ryankan',
    jp: '両嵌',
    category: 'formas',
    shortMeaning: 'Duplo Kanchan consecutivo (ex: 246 ou 357).',
    detailedExplanation:
      'Em 357m, tanto 4m quanto 6m completam a sequência (8 peças — igual a um Ryanmen!). Muito superior a um Kanchan comum.',
    exampleTiles: '357m',
    exampleNote: 'Aceita 4m ou 6m para formar sequência!',
    relatedTerms: ['Kanchan', 'Ryanmen'],
  },
  {
    id: 'five-blocks',
    term: 'Teoria dos 5 Blocos',
    jp: '5ブロック理論',
    category: 'formas',
    shortMeaning: 'Estratégia base de eficiência: montar exatamente 5 blocos (4 grupos + 1 par).',
    detailedExplanation:
      'Se você segurar 6 blocos (ex: 5 proto-sequências + 1 par), o 6º bloco desperdiça espaço na sua mão de 13 peças. Identifique seus 5 melhores blocos e corte o mais fraco (normalmente Penchan ou Kanchan).',
    relatedTerms: ['Ukeire', 'Taatsu'],
  },

  // === CHAMADAS & REGRAS ===
  {
    id: 'riichi',
    term: 'Riichi',
    jp: '立直 / リーチ',
    category: 'chamadas',
    shortMeaning: 'Declarar Tenpai com a mão fechada apostando 1.000 pontos.',
    detailedExplanation:
      'Você vira a peça descartada de lado (90°), coloca um bastão de 1.000 pontos na mesa e trava sua mão (não pode mais mudar suas peças). Em troca, ganha +1 Han de Yaku, chance de Ippatsu (+1 Han), Uradora e coloca enorme pressão psicológica nos oponentes.',
    relatedTerms: ['Ippatsu', 'Uradora', 'Dama'],
  },
  {
    id: 'dama',
    term: 'Dama (Damaten)',
    jp: '黙聴 / ダマ',
    category: 'chamadas',
    shortMeaning: 'Estar em Tenpai de mão fechada SEM declarar Riichi (silencioso).',
    detailedExplanation:
      'Útil quando você já tem uma mão muito cara com Yaku garantido (Mangan+) ou no All-Last precisando de poucos pontos — assim os oponentes não percebem o perigo e continuam descartando peças perigosas.',
    relatedTerms: ['Riichi', 'Tenpai'],
  },
  {
    id: 'menzen',
    term: 'Menzen (Mão Fechada)',
    jp: '門前',
    category: 'chamadas',
    shortMeaning: 'Mão que não fez nenhuma chamada aberta (Chi, Pon ou Kan aberto).',
    detailedExplanation:
      'Manter a mão em Menzen libera Riichi, Menzen Tsumo, Pinfu, Iipeikou, Chiitoitsu e dá mais Han em Yakus como Honitsu (3 vs 2) e Sanshoku (2 vs 1). Fazer Ankan (Kan fechado) NÃO quebra Menzen!',
    relatedTerms: ['Naki', 'Riichi'],
  },
  {
    id: 'naki',
    term: 'Naki (Furo / Abrir a Mão)',
    jp: '鳴き / 副露',
    category: 'chamadas',
    shortMeaning: 'Chamar peças descartadas pelos oponentes (Chi, Pon ou Kan aberto).',
    detailedExplanation:
      'Acelera sua mão, mas reduz sua defesa (menos peças na mão para descartar com segurança) e tira o direito a Riichi/Pinfu. Regra de ouro: só abra se tiver Yaku claro e velocidade ou valor!',
    relatedTerms: ['Chi', 'Pon', 'Kan', 'Menzen'],
  },
  {
    id: 'chi',
    term: 'Chi',
    jp: 'チー',
    category: 'chamadas',
    shortMeaning: 'Chamar o descarte APENAS do jogador à sua esquerda (Kamicha) para formar sequência.',
    detailedExplanation:
      'Abre a mão. Lembre-se: você só pode dar Chi no descarte do jogador imediatamente anterior a você! Se outro jogador quiser dar Pon ou Ron na mesma peça, Pon e Ron têm prioridade sobre Chi.',
    relatedTerms: ['Pon', 'Kamicha', 'Kuikae'],
  },
  {
    id: 'pon',
    term: 'Pon',
    jp: 'ポン',
    category: 'chamadas',
    shortMeaning: 'Chamar o descarte de QUALQUER jogador para formar uma trinca (Koutsu).',
    detailedExplanation:
      'Você precisa já ter um par dessa peça na mão. Abre a mão e pula a vez dos jogadores entre quem descartou e você. Tem prioridade sobre Chi, mas perde prioridade para Ron.',
    relatedTerms: ['Chi', 'Koutsu', 'Naki'],
  },
  {
    id: 'kan',
    term: 'Kan',
    jp: '槓 / カン',
    category: 'chamadas',
    shortMeaning: 'Declarar uma quadra de 4 peças iguais (abre novo indicador de Dora!).',
    detailedExplanation:
      'Existem 3 tipos: Ankan (4 peças fechadas na mão — mantém Menzen!), Daiminkan (chamar a 4ª de um descarte — abre a mão) e Shouminkan (adicionar a 4ª peça a um Pon já aberto). Dá uma compra extra da muralha morta (Rinshan) e revela uma nova Dora na mesa (cuidado: também pode ajudar os oponentes!).',
    relatedTerms: ['Dora', 'Rinshan', 'Chankan'],
  },
  {
    id: 'ippatsu',
    term: 'Ippatsu',
    jp: '一発',
    category: 'chamadas',
    shortMeaning: 'Yaku bônus (+1 Han) por vencer dentro de 1 volta completa após declarar Riichi.',
    detailedExplanation:
      'Vale tanto para Ron quanto para Tsumo até sua próxima compra após o Riichi. Atenção: se QUALQUER jogador chamar Chi, Pon ou Kan durante essa volta, o Ippatsu é cancelado imediatamente!',
    relatedTerms: ['Riichi'],
  },
  {
    id: 'kuitan',
    term: 'Kuitan',
    jp: '喰いタン',
    category: 'chamadas',
    shortMeaning: 'Regra que permite fazer Tanyao (todos simples 2–8) com a mão aberta.',
    detailedExplanation:
      'É válida na grande maioria dos torneios e plataformas modernas (Mahjong Soul, Tenhou, WRC, EMA). Permite abrir a mão rapidamente com Chi/Pon mantendo Tanyao como Yaku garantido.',
    relatedTerms: ['Naki', 'Yaku'],
  },
  {
    id: 'atozuke',
    term: 'Atozuke',
    jp: '後付け',
    category: 'chamadas',
    shortMeaning: 'Abrir a mão antes de ter o Yaku pronto, esperando completá-lo depois.',
    detailedExplanation:
      'Exemplo: chamar Chi em 234m tendo par de Dragão Branco na mão, contando que vai conseguir o Pon do Dragão depois. Se você chegar em Tenpai sem completar o Dragão, não poderá vencer nas peças que não fecham Yaku!',
    relatedTerms: ['Yaku', 'Naki'],
  },
  {
    id: 'kuikae',
    term: 'Kuikae (Troca Proibida)',
    jp: '喰い替え',
    category: 'chamadas',
    shortMeaning: 'Regra que proíbe chamar uma peça e descartar a mesma peça (ou o outro lado do Chi) no mesmo turno.',
    detailedExplanation:
      'Exemplo ilegal: ter 456m, chamar Chi no 3m com 45m e descartar o 6m no mesmo turno. Em torneios presenciais isso causa penalidade!',
    relatedTerms: ['Chi', 'Chombo'],
  },
  {
    id: 'chombo',
    term: 'Chombo',
    jp: '錯和 / チョンボ',
    category: 'chamadas',
    shortMeaning: 'Falta grave em torneio (ex: Ron em Furiten, Ron sem Yaku, Riichi sem Tenpai).',
    detailedExplanation:
      'No jogo online o sistema bloqueia erros, mas em TORNEIOS PRESENCIAIS um Chombo geralmente custa uma penalidade pesada (8.000 a 12.000 pontos ou -20 pontos de torneio!). Sempre cheque seu Yaku e seu rio antes de declarar Ron!',
    relatedTerms: ['Furiten', 'Yaku', 'Kuikae'],
  },

  // === DEFESA & LEITURA ===
  {
    id: 'betaori',
    term: 'Betaori (Fold Total)',
    jp: 'ベタ降り',
    category: 'defesa',
    shortMeaning: 'Desistir completamente da própria mão para focar 100% em não levar Ron.',
    detailedExplanation:
      'A habilidade defensiva mais importante do Riichi! Quando um oponente declara Riichi e sua mão está longe (2-shanten ou pior), quebre sua própria mão sem dó e descarte apenas Genbutsu, Honras mortas, Kabe e Suji.',
    relatedTerms: ['Genbutsu', 'Suji', 'Kabe', 'Deal-in'],
  },
  {
    id: 'deal-in',
    term: 'Deal-in (Houjuu)',
    jp: '放銃',
    category: 'defesa',
    shortMeaning: 'Descartar a peça vencedora que dá Ron para o oponente.',
    detailedExplanation:
      'É o pior resultado possível numa rodada porque você paga o valor total sozinho. Reduzir sua taxa de Deal-in para abaixo de 12–13% é o caminho mais rápido para ganhar torneios.',
    relatedTerms: ['Ron', 'Betaori'],
  },
  {
    id: 'genbutsu',
    term: 'Genbutsu',
    jp: '現物',
    category: 'defesa',
    shortMeaning: 'Peça 100% segura contra um oponente específico por causa da regra do Furiten.',
    detailedExplanation:
      'São Genbutsu contra um jogador em Riichi: (1) TODAS as peças que estão no rio de descartes dele; (2) TODAS as peças descartadas por qualquer jogador da mesa DEPOIS que ele declarou Riichi (se ele não deu Ron na hora, entrou em Furiten!).',
    relatedTerms: ['Betaori', 'Furiten', 'Suji'],
  },
  {
    id: 'suji',
    term: 'Suji',
    jp: '筋',
    category: 'defesa',
    shortMeaning: 'Relação de peças separadas por 3 números (1-4-7, 2-5-8, 3-6-9) usada para defesa.',
    detailedExplanation:
      'Se um oponente em Riichi tem 4m como Genbutsu, ele NÃO pode estar esperando 1m ou 7m em uma espera Ryanmen (23m ou 56m), pois estaria em Furiten no 4m! Por isso 1m e 7m são "Suji" (mais seguros). ATENÇÃO: Suji NÃO protege contra espera Kanchan, Penchan, Shanpon ou Tanki!',
    exampleTiles: '1m4m7m',
    exampleNote: 'Linha Suji 1-4-7: se o 4m é Genbutsu, 1m e 7m ficam protegidos contra Ryanmen.',
    relatedTerms: ['Genbutsu', 'Ryousuji', 'Katasuji', 'Musuji'],
  },
  {
    id: 'ryousuji',
    term: 'Ryousuji vs Katasuji',
    jp: '両筋 / 片筋',
    category: 'defesa',
    shortMeaning: 'Suji pelos dois lados (ex: 1 e 7 protegem 4) vs Suji por apenas um lado.',
    detailedExplanation:
      'Peças centrais (4, 5, 6) podem perder para DOIS Ryanmens diferentes (ex: 4 perde para 23 e para 56). Se apenas o 1 é Genbutsu, o 4 é Katasuji (ainda perigoso contra 56!). Só quando 1 E 7 são Genbutsu o 4 vira Ryousuji (protegido dos dois lados).',
    relatedTerms: ['Suji', 'Musuji'],
  },
  {
    id: 'musuji',
    term: 'Musuji',
    jp: '無筋',
    category: 'defesa',
    shortMeaning: 'Peça numérica que NÃO está protegida por Suji — alto risco contra Riichi.',
    detailedExplanation:
      'Especialmente Musuji 4, 5 e 6 são as peças mais perigosas da mesa porque podem acertar dois Ryanmens, além de Kanchan, Shanpon e Tanki!',
    relatedTerms: ['Suji', 'Betaori'],
  },
  {
    id: 'kabe',
    term: 'Kabe (No-Chance / Parede)',
    jp: '壁 / ノーチャンス',
    category: 'defesa',
    shortMeaning: 'Quando todas as 4 cópias de uma peça estão visíveis, bloqueando sequências vizinhas.',
    detailedExplanation:
      'Exemplo clássico: se você vê todas as 4 cópias de 3p na mesa/sua mão, é matematicamente IMPOSSÍVEL o oponente ter 23p ou 34p! Logo 1p e 2p não podem perder para Ryanmen nem Penchan (só para par/trinca). Se 3 cópias estão visíveis, chama-se "One-Chance" (também ajuda muito na defesa!).',
    exampleTiles: '3333p',
    exampleNote: 'Quatro 3p visíveis formam uma "parede" (Kabe) que torna 1p e 2p muito seguros!',
    relatedTerms: ['Betaori', 'Suji'],
  },
  {
    id: 'shonpai',
    term: 'Shonpai (vs 1-kire / 2-kire)',
    jp: '生牌',
    category: 'defesa',
    shortMeaning: 'Peça "viva" cuja 0 cópia foi descartada na mesa ainda.',
    detailedExplanation:
      'Muito usado para Honras (Ventos e Dragões). Uma Honra Shonpai (0 na mesa) é perigosa no meio/fim do jogo porque pode dar Pon ou Ron de Shanpon com Yakuhai. Já uma Honra com 2 descartadas (2-kire) ou 3 visíveis é extremamente segura (só perde para Jigoku Tanki — espera de par na última cópia)!',
    relatedTerms: ['Betaori', 'Tanki'],
  },
  {
    id: 'mawashi-uchi',
    term: 'Mawashi-uchi',
    jp: '回し打ち',
    category: 'defesa',
    shortMeaning: 'Defesa flexível: descartar peças seguras tentando manter a chance de voltar ao ataque.',
    detailedExplanation:
      'Meio-termo entre atacar cegamente (Push) e destruir toda a mão (Betaori). Se você tem uma peça segura que apenas atrasa ligeiramente sua mão sem destruí-la, pode usá-la para ver se compra peças boas e ainda atacar.',
    relatedTerms: ['Betaori', 'Oikake Riichi'],
  },
  {
    id: 'oikake-riichi',
    term: 'Oikake Riichi (Riichi de Perseguição)',
    jp: '追っかけリーチ',
    category: 'defesa',
    shortMeaning: 'Declarar Riichi DEPOIS que outro oponente já está em Riichi.',
    detailedExplanation:
      'É o contra-ataque clássico (Push)! Vale muito a pena quando você está em Tenpai com boa espera (Ryanmen) ou mão cara (3900+), especialmente se for o Dealer.',
    relatedTerms: ['Riichi', 'Mawashi-uchi'],
  },

  // === PONTUAÇÃO & TORNEIO ===
  {
    id: 'han',
    term: 'Han',
    jp: '翻 / 飜',
    category: 'pontuacao',
    shortMeaning: 'Unidade principal de valor da mão (cada Han dobra a pontuação até Mangan).',
    detailedExplanation:
      'Soma do valor de todos os seus Yakus + Doras + Aka-Doras + Uradoras. 5 Han = Mangan (8.000 / 12.000 Dealer); 6–7 = Haneman; 8–10 = Baiman; 11–12 = Sanbaiman; 13+ = Yakuman.',
    relatedTerms: ['Fu', 'Mangan', 'Yaku'],
  },
  {
    id: 'fu',
    term: 'Fu (Minipontos)',
    jp: '符',
    category: 'pontuacao',
    shortMeaning: 'Pontos secundários usados para calcular o valor exato de mãos de 1 a 4 Han.',
    detailedExplanation:
      'Começa com base 20 Fu e soma bônus por Menzen Ron (+10), Tsumo (+2), espera difícil (+2), par de valor (+2) e trincas/Kans (+2 a +32), arredondando para a próxima dezena (30, 40, 50...). Exceções fixas: Pinfu+Tsumo = 20 Fu; Chiitoitsu = 25 Fu; mão aberta sem extras = 30 Fu. A partir de 5 Han (Mangan), o Fu não importa mais!',
    relatedTerms: ['Han', 'Mangan'],
  },
  {
    id: 'mangan',
    term: 'Mangan / Haneman / Baiman / Yakuman',
    jp: '満貫 / 役満',
    category: 'pontuacao',
    shortMeaning: 'Degraus fixos de pontuação alta (Limit Hands).',
    detailedExplanation:
      'Mangan (5 Han ou 4h 40fu+): 8.000 pts (12.000 Dealer). Haneman (6–7 Han): 12.000 (18.000 Dealer). Baiman (8–10 Han): 16.000 (24.000 Dealer). Sanbaiman (11–12 Han): 24.000 (36.000 Dealer). Yakuman (13+ Han ou mãos lendárias): 32.000 (48.000 Dealer)!',
    relatedTerms: ['Han', 'Fu'],
  },
  {
    id: 'honba',
    term: 'Honba (Repetição de Rodada)',
    jp: '本場',
    category: 'pontuacao',
    shortMeaning: 'Contador que sobe +1 quando o Dealer vence ou há empate — adiciona +300 pontos à próxima vitória.',
    detailedExplanation:
      'Cada Honba acrescenta +300 pontos no Ron (ou +100 de cada jogador no Tsumo). Ex: em 2 Honba, um Ron paga +600 pontos extras!',
    relatedTerms: ['Renchan', 'Oya'],
  },
  {
    id: 'renchan',
    term: 'Renchan',
    jp: '連荘',
    category: 'pontuacao',
    shortMeaning: 'Quando o Dealer (Oya) continua sendo o Dealer na rodada seguinte.',
    detailedExplanation:
      'Acontece quando o Dealer vence a mão ou termina em Tenpai em um empate (Ryukyoku). O número da rodada não avança e o Honba sobe +1!',
    relatedTerms: ['Oya', 'Honba'],
  },
  {
    id: 'ryukyoku',
    term: 'Ryukyoku (Empate Exaustivo)',
    jp: '流局',
    category: 'pontuacao',
    shortMeaning: 'Fim da rodada quando todas as peças compráveis da muralha acabam sem vencedor.',
    detailedExplanation:
      'Todos revelam se estão em Tenpai ou Noten. Quem está em Noten paga 3.000 pontos (divididos entre quem está em Tenpai). Bastões de Riichi na mesa ficam acumulados para o próximo vencedor!',
    relatedTerms: ['Tenpai', 'Noten', 'Honba'],
  },
  {
    id: 'tonpuusen-hanchan',
    term: 'Tonpuusen vs Hanchan',
    jp: '東風戦 / 半荘',
    category: 'pontuacao',
    shortMeaning: 'Partida curta de 1 vento (só Rodada Leste) vs Partida completa de 2 ventos (Leste + Sul).',
    detailedExplanation:
      'Tonpuusen tem no mínimo 4 rodadas (Leste 1 a Leste 4). Hanchan (o padrão da maioria dos torneios presenciais!) tem no mínimo 8 rodadas (Leste 1–4 e Sul 1–4).',
    relatedTerms: ['All-Last', 'Uma'],
  },
  {
    id: 'all-last',
    term: 'All-Last (Oorasu)',
    jp: 'オーラス',
    category: 'pontuacao',
    shortMeaning: 'A última rodada oficial da partida (Leste 4 no Tonpuusen ou Sul 4 no Hanchan).',
    detailedExplanation:
      'Momento mais tático do torneio! Cada decisão depende exatamente da diferença de pontos no placar para subir de colocação ou proteger sua posição.',
    relatedTerms: ['Uma', 'Tonpuusen vs Hanchan'],
  },
  {
    id: 'uma',
    term: 'Uma (Bônus de Colocação)',
    jp: 'ウマ',
    category: 'pontuacao',
    shortMeaning: 'Bônus/penalidade fixa aplicada conforme sua posição final (1º, 2º, 3º ou 4º lugar).',
    detailedExplanation:
      'Em torneios (ex: EMA +15/+5/-5/-15 ou WRC), ficar em 4º lugar sofre uma punição pesada. Por isso, em Riichi competitivo, EVITAR o 4º lugar é ainda mais importante do que arriscar tudo pelo 1º!',
    relatedTerms: ['All-Last', 'Betaori'],
  },
  {
    id: 'takame',
    term: 'Takame (vs Yasume)',
    jp: '高め / 安め',
    category: 'pontuacao',
    shortMeaning: 'Quando sua mão espera 2+ peças, Takame é a peça que vale MAIS pontos.',
    detailedExplanation:
      'Exemplo: 234m + 234p + 23s esperando 1s ou 4s. O 1s ganha barato (Yasume), mas o 4s completa Sanshoku Doujun + Tanyao (+3 Han extras = Takame!).',
    relatedTerms: ['Yaku', 'Ryanmen'],
  },

  // === MESA & PEÇAS ===
  {
    id: 'oya-ko',
    term: 'Oya (Dealer) & Ko (Non-Dealer)',
    jp: '親 / 子',
    category: 'mesa',
    shortMeaning: 'Oya é o jogador no Vento Leste da rodada (ganha 1,5x mais pontos); Ko são os outros 3.',
    detailedExplanation:
      'O Oya sempre começa jogando, ganha 50% a mais em todas as vitórias (ex: Mangan 12.000 em vez de 8.000) e mantém a vez se vencer (Renchan). Porém, quando um Ko dá Tsumo, o Oya paga o dobro dos outros!',
    relatedTerms: ['Renchan', 'Dabuton'],
  },
  {
    id: 'dabuton',
    term: 'Dabuton (Double East)',
    jp: 'ダブ東',
    category: 'mesa',
    shortMeaning: 'Trinca de Vento Leste (東) quando você é o Dealer na Rodada Leste = 2 Han!',
    detailedExplanation:
      'Vale 1 Han pelo Vento da Rodada + 1 Han pelo seu Vento de Assento! É uma das armas mais rápidas para construir mãos caras.',
    exampleTiles: '111z',
    relatedTerms: ['Oya', 'Yaku'],
  },
  {
    id: 'posicoes',
    term: 'Kamicha, Toimen e Shimocha',
    jp: '上家 / 対面 / 下家',
    category: 'mesa',
    shortMeaning: 'Nomes dos 3 oponentes na mesa: Esquerda, Frente e Direita.',
    detailedExplanation:
      'Kamicha = jogador à sua ESQUERDA (o único de quem você pode chamar Chi!). Toimen = jogador à sua FRENTE. Shimocha = jogador à sua DIREITA (joga logo depois de você).',
    relatedTerms: ['Chi'],
  },
  {
    id: 'tsumogiri-tedashi',
    term: 'Tsumogiri vs Tedashi',
    jp: 'ツモ切り / 手出し',
    category: 'mesa',
    shortMeaning: 'Descartar a peça que acabou de comprar (Tsumogiri) vs trocar por uma peça de dentro da mão (Tedashi).',
    detailedExplanation:
      'Observar se um oponente fez Tedashi (tirou de dentro da mão) ajuda a ler que ele melhorou a mão e em qual região está trabalhando. Após Riichi, quase todos os descartes são Tsumogiri.',
    relatedTerms: ['Betaori'],
  },
  {
    id: 'yaochuuhai',
    term: 'Yaochuuhai & Chunchanpai',
    jp: '么九牌 / 中張牌',
    category: 'mesa',
    shortMeaning: 'Terminais e Honras (1, 9 e Ventos/Dragões) vs Simples (2 a 8).',
    detailedExplanation:
      'Yaochuuhai são os 13 tipos de peças das pontas e honras (usados em Kokushi, Chanta, Honroutou). Chunchanpai são os simples de 2 a 8 (usados em Tanyao!).',
    exampleTiles: '19m19p19s1234567z',
    exampleNote: 'Todas as 13 Yaochuuhai (Terminais e Honras).',
    relatedTerms: ['Yaku', 'Kuitan'],
  },
  {
    id: 'naipes',
    term: 'Manzu, Pinzu, Souzu & Jihai',
    jp: '萬子 / 筒子 / 索子 / 字牌',
    category: 'mesa',
    shortMeaning: 'Os 3 naipes numéricos (Caracteres, Círculos, Bambus) e as Honras.',
    detailedExplanation:
      'Manzu (m) = Caracteres chineses de 1 a 9. Pinzu (p) = Círculos/Moedas de 1 a 9. Souzu (s) = Bambus de 1 a 9 (o 1s é o pássaro!). Jihai (z) = Honras (4 Ventos 東南西北 e 3 Dragões 白發中).',
    exampleTiles: '1m5p1s1z5z6z7z',
    relatedTerms: ['Yaochuuhai'],
  },
];
