import React, { useState } from 'react';
import { AlertTriangle, BookMarked, Search, Table } from 'lucide-react';
import { YAKU_CATALOG } from '../data/curriculum';
import { calculatePaymentFromHanFu } from '../engine/yaku';
import { TileRow } from './TileRow';

interface YakuReferenceViewProps {
  showTileLabels: boolean;
}

export const YakuReferenceView: React.FC<YakuReferenceViewProps> = ({ showTileLabels }) => {
  const [subTab, setSubTab] = useState<'yakus' | 'table'>('yakus');
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'all' | 'common' | 'open' | 'closed' | 'yakuman'>('all');
  const [tableDealer, setTableDealer] = useState(false);

  const filtered = YAKU_CATALOG.filter((y) => {
    const q = query.trim().toLowerCase();
    const matchesQ =
      !q ||
      y.nameJp.toLowerCase().includes(q) ||
      y.namePt.toLowerCase().includes(q) ||
      y.description.toLowerCase().includes(q);
    if (!matchesQ) return false;
    if (filter === 'common') return y.frequency === 'Muito Comum' || y.frequency === 'Comum';
    if (filter === 'open') return y.openHan !== 0;
    if (filter === 'closed') return y.openHan === 0;
    if (filter === 'yakuman') return y.frequency === 'Raro / Yakuman';
    return true;
  });

  const fuRows = [20, 25, 30, 40, 50, 60, 70];
  const hanCols = [1, 2, 3, 4];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-white">Enciclopédia de Yaku &amp; Tabela de Pontos</h1>
          <p className="text-xs text-stone-400 mt-0.5">
            Referência rápida de bolso para memorizar os padrões vencedores e os pagamentos oficiais.
          </p>
        </div>

        <div className="flex rounded-xl bg-stone-900 p-1 border border-stone-800">
          <button
            onClick={() => setSubTab('yakus')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition cursor-pointer ${
              subTab === 'yakus' ? 'bg-emerald-600 text-white' : 'text-stone-400 hover:text-stone-200'
            }`}
          >
            <BookMarked className="h-3.5 w-3.5" />
            Todos os Yakus
          </button>
          <button
            onClick={() => setSubTab('table')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition cursor-pointer ${
              subTab === 'table' ? 'bg-emerald-600 text-white' : 'text-stone-400 hover:text-stone-200'
            }`}
          >
            <Table className="h-3.5 w-3.5" />
            Tabela Han × Fu
          </button>
        </div>
      </div>

      {subTab === 'yakus' ? (
        <>
          {/* FILTROS */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-2xl border border-stone-800 bg-stone-900/60 p-3.5">
            <div className="relative flex-1 max-w-md">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-500" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar Yaku (ex: Pinfu, Tanyao, Honitsu, pares)..."
                className="w-full rounded-xl border border-stone-700 bg-stone-950 py-2 pl-9 pr-3 text-xs text-stone-100 placeholder:text-stone-500 focus:border-emerald-500 focus:outline-none"
              />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  ['all', 'Todos'],
                  ['common', 'Essenciais de Torneio'],
                  ['open', 'Vale Aberta'],
                  ['closed', 'Só Fechada'],
                  ['yakuman', 'Yakuman'],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  onClick={() => setFilter(key)}
                  className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition cursor-pointer ${
                    filter === key
                      ? 'bg-emerald-600 text-white'
                      : 'bg-stone-950 text-stone-400 border border-stone-800 hover:text-stone-200'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* CARDS DE YAKU */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {filtered.map((y) => (
              <div
                key={y.id}
                className="flex flex-col justify-between rounded-2xl border border-stone-800 bg-stone-900/60 p-4 space-y-3"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-base font-bold text-white">{y.nameJp}</h3>
                      <p className="text-xs text-emerald-300/90">{y.namePt}</p>
                    </div>
                    <div className="flex flex-col items-end gap-1 shrink-0">
                      <span className="rounded-md bg-amber-500/15 border border-amber-500/30 px-2 py-0.5 text-[11px] font-bold text-amber-300">
                        Fechada: {typeof y.closedHan === 'number' ? `${y.closedHan} Han` : y.closedHan}
                      </span>
                      <span
                        className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                          y.openHan === 0
                            ? 'bg-stone-800 text-stone-500'
                            : 'bg-sky-500/15 border border-sky-500/30 text-sky-300'
                        }`}
                      >
                        {y.openHan === 0
                          ? 'Apenas Fechada'
                          : `Aberta: ${typeof y.openHan === 'number' ? `${y.openHan} Han` : y.openHan}`}
                      </span>
                    </div>
                  </div>

                  <p className="text-xs leading-relaxed text-stone-300">{y.description}</p>
                </div>

                <div className="space-y-2">
                  <div className="felt-table rounded-xl border border-emerald-500/20 p-2.5 overflow-x-auto">
                    <TileRow notation={y.exampleTiles} size="xs" showLabel={showTileLabels} />
                  </div>

                  {y.pitfall && (
                    <div className="flex items-start gap-1.5 rounded-lg bg-rose-950/35 border border-rose-500/25 px-2.5 py-1.5 text-[11px] text-rose-200">
                      <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-rose-400 mt-0.5" />
                      <span>{y.pitfall}</span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </>
      ) : (
        /* TABELA HAN x FU */
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-stone-800 bg-stone-900/60 p-4">
            <div className="text-xs text-stone-300">
              Dica para memorizar rápido: <strong>30 Fu</strong> é o valor mais comum de todos!
              Decore a escada de Non-Dealer 30 Fu: <strong>1000 → 2000 → 3900 → 7700 (Mangan 8000)</strong>.
              Para Dealer (Oya), multiplique por 1,5x: <strong>1500 → 2900 → 5800 → 11600 (12000)</strong>.
            </div>
            <div className="flex rounded-xl bg-stone-950 p-1 border border-stone-800">
              <button
                onClick={() => setTableDealer(false)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                  !tableDealer ? 'bg-emerald-600 text-white' : 'text-stone-400'
                }`}
              >
                Non-Dealer (Ko)
              </button>
              <button
                onClick={() => setTableDealer(true)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                  tableDealer ? 'bg-amber-500 text-stone-950' : 'text-stone-400'
                }`}
              >
                Dealer (Oya / Leste)
              </button>
            </div>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-stone-800 bg-stone-900/60">
            <table className="w-full text-left text-xs">
              <thead className="bg-stone-950 text-stone-300 uppercase">
                <tr>
                  <th className="px-4 py-3 font-bold">Fu</th>
                  {hanCols.map((h) => (
                    <th key={h} className="px-4 py-3 font-bold">
                      {h} Han <span className="font-normal text-stone-500">(Ron / Tsumo)</span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-800">
                {fuRows.map((fu) => (
                  <tr key={fu} className={fu === 30 ? 'bg-emerald-950/25' : 'hover:bg-stone-800/40'}>
                    <td className="px-4 py-3 font-bold text-amber-300">
                      {fu} Fu
                      {fu === 20 && <span className="block text-[10px] font-normal text-stone-400">Pinfu Tsumo</span>}
                      {fu === 25 && <span className="block text-[10px] font-normal text-stone-400">Chiitoitsu</span>}
                    </td>
                    {hanCols.map((han) => {
                      const impossibleRon = fu === 20 || (fu === 25 && han === 1);
                      const impossibleTsumo = (fu === 20 && han === 1) || (fu === 25 && han <= 2);
                      const ron = calculatePaymentFromHanFu(han, fu, tableDealer, false);
                      const tsumo = calculatePaymentFromHanFu(han, fu, tableDealer, true);
                      return (
                        <td key={han} className="px-4 py-3">
                          <div className="font-bold text-stone-100">
                            {impossibleRon ? '—' : ron.limitName ? `${ron.ronPayment} (${ron.limitName})` : ron.ronPayment}
                          </div>
                          <div className="text-[11px] text-emerald-400/90">
                            {impossibleTsumo
                              ? '—'
                              : tableDealer
                                ? `${tsumo.tsumoNonDealerPay} todos`
                                : `${tsumo.tsumoNonDealerPay}/${tsumo.tsumoDealerPay}`}
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* LIMIT HANDS */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            {[
              { name: 'Mangan', han: '5 Han (ou 4h 40fu+)', pts: tableDealer ? '12.000 (4000 todos)' : '8.000 (2000/4000)' },
              { name: 'Haneman', han: '6–7 Han', pts: tableDealer ? '18.000 (6000 todos)' : '12.000 (3000/6000)' },
              { name: 'Baiman', han: '8–10 Han', pts: tableDealer ? '24.000 (8000 todos)' : '16.000 (4000/8000)' },
              { name: 'Sanbaiman', han: '11–12 Han', pts: tableDealer ? '36.000 (12000 todos)' : '24.000 (6000/12000)' },
              { name: 'Yakuman', han: '13+ Han / Especial', pts: tableDealer ? '48.000 (16000 todos)' : '32.000 (8000/16000)' },
            ].map((lim) => (
              <div key={lim.name} className="rounded-xl border border-amber-500/25 bg-stone-900/70 p-3">
                <div className="text-xs font-bold text-amber-300">{lim.name}</div>
                <div className="text-[11px] text-stone-400">{lim.han}</div>
                <div className="mt-1.5 text-sm font-black text-white">{lim.pts}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
