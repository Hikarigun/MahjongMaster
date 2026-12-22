import {
  TOTAL_TILE_TYPES,
  YAOCHUU_TILES,
  TileId,
  countsFromTiles,
  isHonor,
  isTerminal,
  tileNumber,
  tileSuit,
  tileToCode,
} from './tiles';

export interface ShantenResult {
  shanten: number; // -1 = Agari (completa), 0 = Tenpai, 1 = Iishanten, ...
  standard: number;
  chiitoitsu: number;
  kokushi: number;
  bestType: 'standard' | 'chiitoitsu' | 'kokushi';
}

export interface UkeireTile {
  tile: TileId;
  remaining: number;
}

export interface DiscardOption {
  discard: TileId;
  shanten: number;
  ukeireCount: number;
  ukeireTiles: UkeireTile[];
  nextAvgUkeire: number; // Qualidade média após a próxima compra (desempate inteligente)
  goodWaitRatio: number; // Fração de compras que viram boas esperas (quando 1-shanten) ou espera atual
  isOptimal: boolean;
  reasonPt: string;
}

// Memoização simples para pares (mentsu, taatsu) de um único naipe de 9 posições
// Cada posição tem 0..4 peças -> chave compacta em string
const suitCache = new Map<string, Array<[number, number]>>();

/**
 * Calcula todos os pares Pareto-ótimos (mentsu, taatsu) extraíveis de um naipe (array de tamanho 9).
 */
function getSuitMentTaatsu(suit: number[]): Array<[number, number]> {
  const key = suit.join('');
  const cached = suitCache.get(key);
  if (cached) return cached;

  // bestTaatsu[m] = máximo de taatsus possível dado exatamente m mentsus
  const bestTaatsu = [-1, -1, -1, -1, -1];
  const arr = [...suit];

  function extractTaatsu(idx: number, mentsu: number, taatsu: number) {
    while (idx < 9 && arr[idx] === 0) idx++;
    if (idx >= 9) {
      if (taatsu > bestTaatsu[mentsu]) bestTaatsu[mentsu] = taatsu;
      return;
    }
    // Opção 1: Par (como taatsu)
    if (arr[idx] >= 2) {
      arr[idx] -= 2;
      extractTaatsu(idx, mentsu, taatsu + 1);
      arr[idx] += 2;
    }
    // Opção 2: Ryanmen / Penchan (idx, idx+1)
    if (idx <= 7 && arr[idx] >= 1 && arr[idx + 1] >= 1) {
      arr[idx]--;
      arr[idx + 1]--;
      extractTaatsu(idx, mentsu, taatsu + 1);
      arr[idx]++;
      arr[idx + 1]++;
    }
    // Opção 3: Kanchan (idx, idx+2)
    if (idx <= 6 && arr[idx] >= 1 && arr[idx + 2] >= 1) {
      arr[idx]--;
      arr[idx + 2]--;
      extractTaatsu(idx, mentsu, taatsu + 1);
      arr[idx]++;
      arr[idx + 2]++;
    }
    // Opção 4: Ignorar peça isolada em idx
    extractTaatsu(idx + 1, mentsu, taatsu);
  }

  function extractMentsu(idx: number, mentsu: number) {
    while (idx < 9 && arr[idx] === 0) idx++;
    if (idx >= 9) {
      extractTaatsu(0, mentsu, 0);
      return;
    }
    let tried = false;
    // Opção A: Trinca (Koutsu)
    if (arr[idx] >= 3) {
      tried = true;
      arr[idx] -= 3;
      extractMentsu(idx, mentsu + 1);
      arr[idx] += 3;
    }
    // Opção B: Sequência (Shuntsu)
    if (idx <= 6 && arr[idx] >= 1 && arr[idx + 1] >= 1 && arr[idx + 2] >= 1) {
      tried = true;
      arr[idx]--;
      arr[idx + 1]--;
      arr[idx + 2]--;
      extractMentsu(idx, mentsu + 1);
      arr[idx]++;
      arr[idx + 1]++;
      arr[idx + 2]++;
    }
    // Opção C: Não formar mentsu começando em idx (pode ser útil como taatsu ou parte de outra sequência)
    // Se não tentou nada ou se pode participar de sequência/taatsu, sempre avançar
    if (!tried || arr[idx] >= 1) {
      extractMentsu(idx + 1, mentsu);
    }
  }

  extractMentsu(0, 0);

  // Filtrar apenas pares Pareto-ótimos (se m1 >= m2 e 2*m1 + t1 >= 2*m2 + t2 e m1+t1 >= m2+t2...)
  const pairs: Array<[number, number]> = [];
  for (let m = 0; m <= 4; m++) {
    if (bestTaatsu[m] >= 0) {
      pairs.push([m, bestTaatsu[m]]);
    }
  }

  if (suitCache.size < 40000) {
    suitCache.set(key, pairs);
  }
  return pairs;
}

function evalStandardNoPair(counts: number[], openMelds: number): number {
  const mPairs = getSuitMentTaatsu(counts.slice(0, 9));
  const pPairs = getSuitMentTaatsu(counts.slice(9, 18));
  const sPairs = getSuitMentTaatsu(counts.slice(18, 27));

  let hMentsu = 0;
  let hTaatsu = 0;
  for (let i = 27; i < 34; i++) {
    if (counts[i] >= 3) hMentsu++;
    else if (counts[i] === 2) hTaatsu++;
  }

  let best = 8;
  for (const [mm, mt] of mPairs) {
    for (const [pm, pt] of pPairs) {
      for (const [sm, st] of sPairs) {
        const mentsu = openMelds + mm + pm + sm + hMentsu;
        const maxTaatsu = Math.max(0, 4 - mentsu);
        const taatsu = Math.min(maxTaatsu, mt + pt + st + hTaatsu);
        const sh = 8 - 2 * mentsu - taatsu;
        if (sh < best) best = sh;
      }
    }
  }
  return best;
}

export function calculateStandardShanten(counts: readonly number[], openMelds = 0): number {
  const c = [...counts];
  let best = evalStandardNoPair(c, openMelds);

  // Tenta extrair cada possível par (Jantai)
  for (let t = 0; t < TOTAL_TILE_TYPES; t++) {
    if (c[t] >= 2) {
      c[t] -= 2;
      const sh = evalStandardNoPair(c, openMelds) - 1;
      c[t] += 2;
      if (sh < best) best = sh;
    }
  }
  return best;
}

export function calculateChiitoitsuShanten(counts: readonly number[], openMelds = 0): number {
  if (openMelds > 0) return 99;
  let pairs = 0;
  let uniqueTypes = 0;
  for (let t = 0; t < TOTAL_TILE_TYPES; t++) {
    if (counts[t] >= 2) pairs++;
    if (counts[t] >= 1) uniqueTypes++;
  }
  // 7 pares distintos necessários (4 peças iguais contam só como 1 par e 1 tipo)
  return 6 - pairs + Math.max(0, 7 - uniqueTypes);
}

export function calculateKokushiShanten(counts: readonly number[], openMelds = 0): number {
  if (openMelds > 0) return 99;
  let uniqueYaochuu = 0;
  let hasPair = false;
  for (const t of YAOCHUU_TILES) {
    if (counts[t] >= 1) uniqueYaochuu++;
    if (counts[t] >= 2) hasPair = true;
  }
  return 13 - uniqueYaochuu - (hasPair ? 1 : 0);
}

export function calculateShanten(counts: readonly number[], openMelds = 0): ShantenResult {
  const standard = calculateStandardShanten(counts, openMelds);
  const chiitoitsu = calculateChiitoitsuShanten(counts, openMelds);
  const kokushi = calculateKokushiShanten(counts, openMelds);

  let shanten = standard;
  let bestType: ShantenResult['bestType'] = 'standard';
  if (chiitoitsu < shanten) {
    shanten = chiitoitsu;
    bestType = 'chiitoitsu';
  }
  if (kokushi < shanten) {
    shanten = kokushi;
    bestType = 'kokushi';
  }
  return { shanten, standard, chiitoitsu, kokushi, bestType };
}

export function calculateShantenFromTiles(tiles: readonly TileId[], openMelds = 0): ShantenResult {
  return calculateShanten(countsFromTiles(tiles), openMelds);
}

/**
 * Retorna todas as peças vencedoras (esperas / waits) de uma mão de 13 peças (ou 13 - 3*openMelds).
 * Só considera peças com menos de 4 cópias já na mão fechada (não existe 5ª cópia!).
 */
export function getWinningTiles(
  counts13: readonly number[],
  openMelds = 0,
  allHandAndMeldCounts?: readonly number[]
): TileId[] {
  const sh = calculateShanten(counts13, openMelds).shanten;
  if (sh !== 0) return [];
  const waits: TileId[] = [];
  const c = [...counts13];
  for (let t = 0; t < TOTAL_TILE_TYPES; t++) {
    const used = allHandAndMeldCounts ? allHandAndMeldCounts[t] : c[t];
    if (used >= 4) continue;
    c[t]++;
    if (calculateShanten(c, openMelds).shanten === -1) {
      waits.push(t);
    }
    c[t]--;
  }
  return waits;
}

/**
 * Calcula Ukeire (aceitação) para uma mão de 13 peças (ou 13 - 3*openMelds).
 */
export function calculateUkeire(
  counts13: readonly number[],
  visibleCounts?: readonly number[],
  openMelds = 0
): { shanten: number; ukeireCount: number; ukeireTiles: UkeireTile[] } {
  const currentSh = calculateShanten(counts13, openMelds).shanten;
  const vis = visibleCounts ?? counts13;
  const c = [...counts13];
  const ukeireTiles: UkeireTile[] = [];
  let ukeireCount = 0;

  for (let t = 0; t < TOTAL_TILE_TYPES; t++) {
    const remaining = Math.max(0, 4 - vis[t]);
    if (remaining === 0 || c[t] >= 4) continue;
    c[t]++;
    const nextSh = calculateShanten(c, openMelds).shanten;
    c[t]--;
    if (nextSh < currentSh) {
      ukeireTiles.push({ tile: t, remaining });
      ukeireCount += remaining;
    }
  }

  return { shanten: currentSh, ukeireCount, ukeireTiles };
}

/**
 * Gera uma explicação didática em Português sobre por que descartar `tile` é bom ou ruim.
 */
function buildDiscardReasonPt(
  discard: TileId,
  handCounts14: readonly number[],
  bestOption: { discard: TileId; shanten: number; ukeireCount: number },
  opt: { shanten: number; ukeireCount: number; ukeireTiles: UkeireTile[] }
): string {
  const code = tileToCode(discard);
  const s = tileSuit(discard);
  const n = tileNumber(discard);
  const isIsoHonor = isHonor(discard) && handCounts14[discard] === 1;
  const hasNeighbor =
    !isHonor(discard) &&
    ((n > 1 && handCounts14[discard - 1] > 0) ||
      (n < 9 && handCounts14[discard + 1] > 0) ||
      (n > 2 && handCounts14[discard - 2] > 0) ||
      (n < 8 && handCounts14[discard + 2] > 0));
  const isIsoTerminal = isTerminal(discard) && handCounts14[discard] === 1 && !hasNeighbor;

  if (opt.shanten > bestOption.shanten) {
    return `Descartar ${code} atrasa a mão para ${opt.shanten}-shanten (enquanto ${tileToCode(bestOption.discard)} mantém ${bestOption.shanten}-shanten). Evite recuar o shanten sem motivo forte de valor/defesa.`;
  }

  if (opt.shanten === 0) {
    const waitStr = opt.ukeireTiles.map((u) => tileToCode(u.tile)).join(', ');
    if (opt.ukeireCount === bestOption.ukeireCount) {
      return `Coloca a mão em Tenpai com a maior aceitação: ${opt.ukeireCount} peças vencedoras (${waitStr || 'nenhuma viva'}).`;
    }
    return `Também dá Tenpai (${waitStr}), mas aceita apenas ${opt.ukeireCount} peças contra ${bestOption.ukeireCount} peças cortando ${tileToCode(bestOption.discard)}.`;
  }

  if (opt.ukeireCount === bestOption.ukeireCount) {
    if (isIsoHonor) {
      return `Cortar a honra isolada ${code} maximiza eficiência (${opt.ukeireCount} peças) porque honras não formam sequências.`;
    }
    if (isIsoTerminal) {
      return `Cortar o terminal isolado ${code} maximiza eficiência (${opt.ukeireCount} peças): 1 e 9 só formam sequências para um lado.`;
    }
    if (!hasNeighbor && handCounts14[discard] === 1) {
      return `Descartar a peça flutuante ${code} preserva os blocos mais fortes e entrega o máximo de ${opt.ukeireCount} peças úteis.`;
    }
    if (s !== 'z' && handCounts14[discard] === 2) {
      return `Quebrar excesso de pares/blocos cortando ${code} mantém o fluxo ideal dos 5 blocos com ${opt.ukeireCount} peças de aceitação.`;
    }
    return `Descarte ótimo de eficiência: mantém ${opt.shanten}-shanten com ${opt.ukeireCount} peças úteis (${opt.ukeireTiles.length} tipos distintos).`;
  }

  const diff = bestOption.ukeireCount - opt.ukeireCount;
  return `Mantém ${opt.shanten}-shanten, mas perde ${diff} peça${diff > 1 ? 's' : ''} de aceitação (${opt.ukeireCount} vs ${bestOption.ukeireCount} cortando ${tileToCode(bestOption.discard)}).`;
}

/**
 * Analisa todos os descartes possíveis de uma mão de 14 peças (ou 14 - 3*openMelds)
 * e retorna ranqueado por eficiência (Shanten -> Ukeire -> Qualidade de 2º nível).
 */
export function analyzeDiscards(
  counts14: readonly number[],
  visibleCounts?: readonly number[],
  openMelds = 0,
  computeLookahead = true
): DiscardOption[] {
  const vis = visibleCounts ? [...visibleCounts] : [...counts14];
  const rawOptions: Array<{
    discard: TileId;
    shanten: number;
    ukeireCount: number;
    ukeireTiles: UkeireTile[];
    nextAvgUkeire: number;
    goodWaitRatio: number;
  }> = [];

  const c = [...counts14];

  for (let d = 0; d < TOTAL_TILE_TYPES; d++) {
    if (c[d] === 0) continue;
    c[d]--;
    const { shanten, ukeireCount, ukeireTiles } = calculateUkeire(c, vis, openMelds);

    let nextAvgUkeire = 0;
    let goodWaitRatio = 0;

    if (computeLookahead && shanten >= 1 && shanten <= 2 && ukeireCount > 0) {
      // Para cada compra útil, mede qual seria o melhor ukeire após o próximo descarte (ponderado por cópias vivas)
      let weightedSum = 0;
      let goodWeight = 0;
      for (const u of ukeireTiles) {
        c[u.tile]++;
        vis[u.tile]++;
        let bestNextUk = 0;
        // Só testa descartes quando não estivermos em shanten 0 (se virou shanten 0, já queremos waits!)
        for (let d2 = 0; d2 < TOTAL_TILE_TYPES; d2++) {
          if (c[d2] === 0 || d2 === u.tile) continue;
          c[d2]--;
          const sh2 = calculateShanten(c, openMelds).shanten;
          if (sh2 < shanten) {
            const uk2 = calculateUkeire(c, vis, openMelds).ukeireCount;
            if (uk2 > bestNextUk) bestNextUk = uk2;
          }
          c[d2]++;
        }
        c[u.tile]--;
        vis[u.tile]--;
        weightedSum += bestNextUk * u.remaining;
        if (shanten === 1 && bestNextUk >= 6) {
          goodWeight += u.remaining;
        }
      }
      nextAvgUkeire = weightedSum / ukeireCount;
      goodWaitRatio = shanten === 1 ? goodWeight / ukeireCount : 0;
    } else if (shanten === 0) {
      goodWaitRatio = ukeireCount >= 6 ? 1 : ukeireCount / 8;
      nextAvgUkeire = ukeireCount;
    }

    rawOptions.push({
      discard: d,
      shanten,
      ukeireCount,
      ukeireTiles,
      nextAvgUkeire: Math.round(nextAvgUkeire * 10) / 10,
      goodWaitRatio,
    });
    c[d]++;
  }

  rawOptions.sort((a, b) => {
    if (a.shanten !== b.shanten) return a.shanten - b.shanten;
    if (b.ukeireCount !== a.ukeireCount) return b.ukeireCount - a.ukeireCount;
    if (Math.abs(b.nextAvgUkeire - a.nextAvgUkeire) > 0.05) {
      return b.nextAvgUkeire - a.nextAvgUkeire;
    }
    // Desempate final: descartar honras/terminais antes de simples centrais
    const safetyWeight = (t: TileId) => {
      if (isHonor(t)) return 3;
      if (isTerminal(t)) return 2;
      const n = tileNumber(t);
      if (n === 2 || n === 8) return 1;
      return 0;
    };
    return safetyWeight(b.discard) - safetyWeight(a.discard);
  });

  if (rawOptions.length === 0) return [];
  const best = rawOptions[0];

  return rawOptions.map((opt) => {
    const isOptimal =
      opt.shanten === best.shanten && opt.ukeireCount === best.ukeireCount;
    return {
      ...opt,
      isOptimal,
      reasonPt: buildDiscardReasonPt(opt.discard, counts14, best, opt),
    };
  });
}

/**
 * Gera uma mão aleatória de 14 peças controlada por shanten alvo ou estilo (ex: Chinitsu / Sem Honras / Completa).
 */
export function generateTrainingHand(options: {
  targetShanten?: number; // 1, 2, 3
  mode?: 'standard' | 'no-honors' | 'chinitsu';
  maxAttempts?: number;
}): TileId[] {
  const { targetShanten, mode = 'standard', maxAttempts = 250 } = options;

  let pool: TileId[] = [];
  if (mode === 'chinitsu') {
    const suitOffset = [0, 9, 18][Math.floor(Math.random() * 3)];
    for (let t = suitOffset; t < suitOffset + 9; t++) {
      for (let k = 0; k < 4; k++) pool.push(t);
    }
  } else if (mode === 'no-honors') {
    for (let t = 0; t < 27; t++) {
      for (let k = 0; k < 4; k++) pool.push(t);
    }
  } else {
    for (let t = 0; t < 34; t++) {
      for (let k = 0; k < 4; k++) pool.push(t);
    }
  }

  let fallback: TileId[] = [];

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    // Em modo standard com shanten baixo (1 ou 2), construir com viés realista de jogo (alguns blocos + aleatórias)
    let hand: TileId[] = [];
    if (mode !== 'chinitsu' && targetShanten !== undefined && targetShanten <= 2) {
      const counts = new Array<number>(34).fill(0);
      const maxTile = mode === 'no-honors' ? 27 : 34;
      const numBlocks = targetShanten === 1 ? 3 : 2;
      for (let b = 0; b < numBlocks; b++) {
        const isSeq = Math.random() < 0.78;
        if (isSeq) {
          const suit = Math.floor(Math.random() * 3) * 9;
          const start = Math.floor(Math.random() * 7);
          const t = suit + start;
          if (counts[t] < 4 && counts[t + 1] < 4 && counts[t + 2] < 4) {
            counts[t]++;
            counts[t + 1]++;
            counts[t + 2]++;
            hand.push(t, t + 1, t + 2);
          }
        } else {
          const t = Math.floor(Math.random() * maxTile);
          if (counts[t] <= 1) {
            counts[t] += 3;
            hand.push(t, t, t);
          }
        }
      }
      // Adiciona taatsu/par para parecer mão real de meio de jogo
      while (hand.length < 14) {
        const t = Math.floor(Math.random() * maxTile);
        if (counts[t] < 4) {
          counts[t]++;
          hand.push(t);
          if (hand.length < 14 && t < 27 && Math.random() < 0.45) {
            const n = tileNumber(t);
            const delta = n === 9 ? -1 : n === 1 ? 1 : Math.random() < 0.5 ? 1 : -1;
            if (counts[t + delta] < 4) {
              counts[t + delta]++;
              hand.push(t + delta);
            }
          }
        }
      }
    } else {
      // Embaralhamento parcial de pool
      const copy = [...pool];
      for (let i = 0; i < 14; i++) {
        const j = i + Math.floor(Math.random() * (copy.length - i));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      hand = copy.slice(0, 14);
    }

    hand.sort((a, b) => a - b);
    fallback = hand;
    const c = countsFromTiles(hand);
    const sh = calculateShanten(c).shanten;

    if (sh === -1) continue; // já está completa
    if (targetShanten !== undefined && sh !== targetShanten) continue;

    // Garante que existe uma escolha interessante (nem todos os descartes são igualmente bons)
    const analysis = analyzeDiscards(c, c, 0, false);
    if (analysis.length >= 2) {
      const best = analysis[0];
      const worst = analysis[analysis.length - 1];
      if (best.ukeireCount > worst.ukeireCount && best.ukeireCount >= 4) {
        return hand;
      }
    }
  }

  return fallback;
}

/**
 * Gera uma mão em Tenpai (13 peças) para o Treinador de Esperas (Wait Quiz).
 */
export function generateTenpaiHand(difficulty: 'basic' | 'complex' | 'chinitsu'): {
  hand13: TileId[];
  waits: TileId[];
  shapeHint: string;
} {
  // Para chinitsu: gera 13 peças em um único naipe garantidamente em Tenpai com >= 2 esperas!
  if (difficulty === 'chinitsu') {
    const suitOffset = [0, 9, 18][Math.floor(Math.random() * 3)];
    for (let attempt = 0; attempt < 400; attempt++) {
      const counts = new Array<number>(34).fill(0);
      const tiles: TileId[] = [];
      // Constrói uma mão completa de 14 peças no naipe (4 melds + 1 par) e remove 1 peça!
      let ok = true;
      for (let m = 0; m < 4; m++) {
        if (Math.random() < 0.82) {
          const start = Math.floor(Math.random() * 7);
          const t = suitOffset + start;
          if (counts[t] < 4 && counts[t + 1] < 4 && counts[t + 2] < 4) {
            counts[t]++;
            counts[t + 1]++;
            counts[t + 2]++;
            tiles.push(t, t + 1, t + 2);
          } else {
            ok = false;
            break;
          }
        } else {
          const t = suitOffset + Math.floor(Math.random() * 9);
          if (counts[t] <= 1) {
            counts[t] += 3;
            tiles.push(t, t, t);
          } else {
            ok = false;
            break;
          }
        }
      }
      if (!ok) continue;
      // Par
      const pairCandidates = [];
      for (let k = 0; k < 9; k++) {
        if (counts[suitOffset + k] <= 2) pairCandidates.push(suitOffset + k);
      }
      if (pairCandidates.length === 0) continue;
      const p = pairCandidates[Math.floor(Math.random() * pairCandidates.length)];
      counts[p] += 2;
      tiles.push(p, p);

      // Remove 1 peça aleatória para gerar Tenpai garantido!
      const removeIdx = Math.floor(Math.random() * tiles.length);
      const removed = tiles.splice(removeIdx, 1)[0];
      counts[removed]--;

      const waits = getWinningTiles(counts);
      if (waits.length >= 2) {
        tiles.sort((a, b) => a - b);
        return {
          hand13: tiles,
          waits,
          shapeHint: `Chinitsu puro com ${waits.length} esperas! Separe as sequências/trincas completas primeiro e isole o bloco restante.`,
        };
      }
    }
  }

  if (difficulty === 'complex') {
    // Formas complexas famosas de 4, 5, 7 ou 10 peças em um naipe + melds limpos em outros naipes
    const complexBlocks: Array<{ nums: number[]; name: string }> = [
      { nums: [2, 3, 4, 5, 6], name: 'Sanmenchan (espera tripla clássica)' },
      { nums: [2, 3, 4, 5], name: 'Nobetan (4 seguidas esperando as pontas para par)' },
      { nums: [2, 2, 2, 3], name: 'Trinca + adjacente (Tanki / Ryanmen)' },
      { nums: [3, 3, 3, 4, 5], name: 'Sanmenchan com trinca (33345 -> espera 2-3-5-6 ou 4!)' },
      { nums: [2, 3, 3, 4, 4, 5, 6], name: 'Forma de 7 peças (múltiplas esperas!)' },
      { nums: [3, 3, 3, 4, 5, 6, 7], name: 'Trinca + Nobetan (5 esperas possíveis!)' },
      { nums: [2, 2, 3, 4, 4, 5, 6], name: 'Entotsu / Par + Sequência sobreposta' },
      { nums: [4, 4, 4, 5, 6, 6, 6], name: 'Duas trincas conectadas (4445666)' },
      { nums: [2, 3, 4, 4, 5, 5, 6], name: 'Duplo Ryanmen sobreposto (2344556)' },
      { nums: [1, 1, 1, 2, 3, 4, 5], name: 'Trinca no terminal + 4 seguidas (1112345)' },
      { nums: [3, 4, 4, 5, 6, 7, 7], name: 'Forma mista de 7 peças' },
      { nums: [2, 2, 3, 3, 4, 4, 5], name: 'Iipeikou estendido (2233445)' },
    ];

    const chosen = complexBlocks[Math.floor(Math.random() * complexBlocks.length)];
    const suits = [0, 9, 18].sort(() => Math.random() - 0.5);
    const mainSuit = suits[0];
    const hand: TileId[] = chosen.nums.map((n) => mainSuit + n - 1);

    // Completa os outros naipes com melds (e par se o bloco tiver tamanho % 3 == 2 -> já tem par/espera de 1)
    // Blocos de tamanho 4 (1 meld + 1) ou 7 (2 melds + 1) precisam de melds extras até chegar a 13 (ou seja, (13 - len)/3 melds!)
    // Blocos de tamanho 5 (1 meld + 2) precisam de 1 par + (13 - 5 - 2)/3 = 2 melds!
    const rem = 13 - hand.length;
    const needPair = rem % 3 === 2;
    const numExtraMelds = Math.floor(rem / 3);

    const otherSuit1 = suits[1];
    const otherSuit2 = suits[2];

    if (needPair) {
      const p = otherSuit2 + Math.floor(Math.random() * 9);
      hand.push(p, p);
    }

    for (let m = 0; m < numExtraMelds; m++) {
      const s = m % 2 === 0 ? otherSuit1 : otherSuit2;
      const start = (m * 3) % 7;
      // Evita estourar 4 peças iguais se coincidir com par
      const candidate = [s + start, s + start + 1, s + start + 2];
      const testCounts = countsFromTiles([...hand, ...candidate]);
      if (candidate.every((t) => testCounts[t] <= 4)) {
        hand.push(...candidate);
      } else {
        // Usa honra trinca garantida
        const h = 27 + m;
        hand.push(h, h, h);
      }
    }

    hand.sort((a, b) => a - b);
    const waits = getWinningTiles(countsFromTiles(hand));
    if (waits.length > 0) {
      return { hand13: hand, waits, shapeHint: chosen.name };
    }
  }

  // Modo básico: 3 melds limpos + 1 par + 1 taatsu (ryanmen / kanchan / penchan / shanpon / tanki)
  const suits = [0, 9, 18].sort(() => Math.random() - 0.5);
  const hand: TileId[] = [];
  const waitType = Math.floor(Math.random() * 5);

  // 3 melds nos naipes suits[1], suits[2] e honra
  const s1Start = Math.floor(Math.random() * 6);
  hand.push(suits[1] + s1Start, suits[1] + s1Start + 1, suits[1] + s1Start + 2);
  const s2Start = Math.floor(Math.random() * 6);
  hand.push(suits[2] + s2Start, suits[2] + s2Start + 1, suits[2] + s2Start + 2);
  const honor = 27 + Math.floor(Math.random() * 7);
  hand.push(honor, honor, honor);

  const mainSuit = suits[0];
  let hint = '';

  if (waitType === 0) {
    // Ryanmen + par
    const r = 1 + Math.floor(Math.random() * 6); // 2..7 -> r..r+1
    hand.push(mainSuit + r, mainSuit + r + 1);
    const p = 27 + ((honor - 27 + 1) % 7);
    hand.push(p, p);
    hint = 'Espera Ryanmen (dois lados) — a melhor espera básica!';
  } else if (waitType === 1) {
    // Kanchan (meio) + par
    const k = Math.floor(Math.random() * 7);
    hand.push(mainSuit + k, mainSuit + k + 2);
    const p = 27 + ((honor - 27 + 2) % 7);
    hand.push(p, p);
    hint = 'Espera Kanchan (peça do meio de uma sequência).';
  } else if (waitType === 2) {
    // Penchan (borda 1-2 ou 8-9) + par
    if (Math.random() < 0.5) {
      hand.push(mainSuit + 0, mainSuit + 1);
    } else {
      hand.push(mainSuit + 7, mainSuit + 8);
    }
    const p = 27 + ((honor - 27 + 3) % 7);
    hand.push(p, p);
    hint = 'Espera Penchan (borda 1-2 esperando 3, ou 8-9 esperando 7).';
  } else if (waitType === 3) {
    // Shanpon (dois pares)
    const p1 = mainSuit + Math.floor(Math.random() * 9);
    const p2 = 27 + ((honor - 27 + 4) % 7);
    hand.push(p1, p1, p2, p2);
    hint = 'Espera Shanpon (dois pares — qualquer um fecha a trinca!).';
  } else {
    // Tanki (espera de par único) -> precisa de mais 1 meld + 1 solta
    const s3 = Math.floor(Math.random() * 7);
    hand.push(mainSuit + s3, mainSuit + s3 + 1, mainSuit + s3 + 2);
    const solo = 27 + ((honor - 27 + 5) % 7);
    hand.push(solo);
    hint = 'Espera Tanki (peça solta esperando seu par).';
  }

  hand.sort((a, b) => a - b);
  const waits = getWinningTiles(countsFromTiles(hand));
  return { hand13: hand, waits, shapeHint: hint };
}
