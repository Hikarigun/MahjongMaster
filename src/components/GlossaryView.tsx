import React, { useMemo, useState } from 'react';
import { BookA, Search, X, Sparkles } from 'lucide-react';
import {
  GLOSSARY_CATEGORIES,
  GLOSSARY_TERMS,
  GlossaryCategory,
} from '../data/glossary';
import { TileRow } from './TileRow';

interface GlossaryViewProps {
  showTileLabels: boolean;
}

export const GlossaryView: React.FC<GlossaryViewProps> = ({ showTileLabels }) => {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<GlossaryCategory | 'all'>('all');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return GLOSSARY_TERMS.filter((item) => {
      if (category !== 'all' && item.category !== category) return false;
      if (!q) return true;
      return (
        item.term.toLowerCase().includes(q) ||
        (item.jp && item.jp.toLowerCase().includes(q)) ||
        item.shortMeaning.toLowerCase().includes(q) ||
        item.detailedExplanation.toLowerCase().includes(q)
      );
    });
  }, [query, category]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-white flex items-center gap-2">
            <BookA className="h-6 w-6 text-teal-400" />
            Glossário Completo de Riichi Mahjong
          </h1>
          <p className="text-xs text-stone-400 mt-0.5">
            Consulte rapidamente o significado de todos os termos japoneses e conceitos usados nas mesas e torneios ({GLOSSARY_TERMS.length} termos).
          </p>
        </div>

        <div className="rounded-xl border border-teal-500/30 bg-teal-950/30 px-3 py-2 text-xs text-teal-200 flex items-center gap-1.5">
          <Sparkles className="h-3.5 w-3.5 text-teal-400" />
          Dica: você também pode clicar em <strong>"Dicionário"</strong> no topo a qualquer hora sem sair do seu treino!
        </div>
      </div>

      {/* BUSCA E CATEGORIAS */}
      <div className="rounded-2xl border border-stone-800 bg-stone-900/60 p-4 space-y-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-500" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Digite o termo que esqueceu (ex: ukeire, suji, kabe, ryanmen, furiten, betaori, oya)..."
            className="w-full rounded-xl border border-stone-700 bg-stone-950 py-2.5 pl-10 pr-9 text-sm text-stone-100 placeholder:text-stone-500 focus:border-teal-400 focus:outline-none"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-white cursor-pointer"
              title="Limpar busca"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-1.5">
          {GLOSSARY_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setCategory(cat.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                category === cat.id
                  ? 'bg-teal-600 text-white'
                  : 'bg-stone-950 text-stone-400 border border-stone-800 hover:text-stone-200'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* LISTA DE TERMOS */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-stone-800 bg-stone-900/50 p-10 text-center space-y-2">
          <p className="text-sm font-bold text-stone-300">Nenhum termo encontrado para "{query}".</p>
          <button
            onClick={() => {
              setQuery('');
              setCategory('all');
            }}
            className="text-xs font-semibold text-teal-400 hover:underline cursor-pointer"
          >
            Mostrar todos os {GLOSSARY_TERMS.length} termos
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filtered.map((item) => (
            <article
              key={item.id}
              className="flex flex-col justify-between rounded-2xl border border-stone-800 bg-stone-900/65 p-4 space-y-3 hover:border-teal-500/35 transition"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-base font-extrabold text-white flex items-center gap-2">
                      {item.term}
                      {item.jp && (
                        <span className="text-xs font-normal text-stone-400">({item.jp})</span>
                      )}
                    </h3>
                    <p className="mt-0.5 text-xs font-semibold text-teal-300">
                      {item.shortMeaning}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-md bg-stone-800 px-2 py-0.5 text-[10px] font-bold uppercase text-stone-300">
                    {GLOSSARY_CATEGORIES.find((c) => c.id === item.category)?.label}
                  </span>
                </div>

                <p className="text-xs leading-relaxed text-stone-300">
                  {item.detailedExplanation}
                </p>
              </div>

              <div className="space-y-2">
                {item.exampleTiles && (
                  <div className="felt-table rounded-xl border border-emerald-500/20 p-2.5 space-y-1.5">
                    <TileRow notation={item.exampleTiles} size="xs" showLabel={showTileLabels} />
                    {item.exampleNote && (
                      <p className="text-[11px] text-emerald-100/90">{item.exampleNote}</p>
                    )}
                  </div>
                )}

                {item.relatedTerms && item.relatedTerms.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    <span className="text-[10px] uppercase text-stone-500 font-bold">Veja também:</span>
                    {item.relatedTerms.map((rel) => (
                      <button
                        key={rel}
                        onClick={() => {
                          setCategory('all');
                          setQuery(rel);
                        }}
                        className="rounded-md border border-stone-700 bg-stone-950 px-2 py-0.5 text-[11px] font-medium text-stone-300 hover:border-teal-400 hover:text-teal-300 transition cursor-pointer"
                      >
                        {rel}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};

interface GlossaryQuickModalProps {
  open: boolean;
  onClose: () => void;
  showTileLabels: boolean;
}

/**
 * Modal de busca rápida acessível pelo cabeçalho a partir de qualquer exercício/partida!
 */
export const GlossaryQuickModal: React.FC<GlossaryQuickModalProps> = ({
  open,
  onClose,
  showTileLabels,
}) => {
  const [query, setQuery] = useState('');

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return GLOSSARY_TERMS.slice(0, 14);
    return GLOSSARY_TERMS.filter(
      (item) =>
        item.term.toLowerCase().includes(q) ||
        (item.jp && item.jp.toLowerCase().includes(q)) ||
        item.shortMeaning.toLowerCase().includes(q) ||
        item.detailedExplanation.toLowerCase().includes(q)
    );
  }, [query]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[85vh] flex flex-col rounded-2xl border border-teal-500/40 bg-[#0d1814] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-stone-800 px-5 py-3.5">
          <div className="flex items-center gap-2">
            <BookA className="h-5 w-5 text-teal-400" />
            <div>
              <h2 className="text-sm font-extrabold text-white">Dicionário Rápido de Mahjong</h2>
              <p className="text-[11px] text-stone-400">Consulte qualquer termo sem sair do seu exercício atual</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-stone-400 hover:bg-stone-800 hover:text-white cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-4 border-b border-stone-800">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-500" />
            <input
              type="text"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar termo (ex: shanten, ukeire, suji, kabe, ryanmen, chombo)..."
              className="w-full rounded-xl border border-stone-700 bg-stone-950 py-2 pl-9 pr-3 text-xs text-stone-100 placeholder:text-stone-500 focus:border-teal-400 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-stone-800/80 px-4 py-2">
          {results.length === 0 ? (
            <p className="py-8 text-center text-xs text-stone-400">
              Nenhum termo encontrado para "{query}".
            </p>
          ) : (
            results.map((item) => (
              <div key={item.id} className="py-3 space-y-1.5">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-white">{item.term}</span>
                  {item.jp && <span className="text-[11px] text-stone-500">{item.jp}</span>}
                </div>
                <p className="text-xs font-semibold text-teal-300">{item.shortMeaning}</p>
                <p className="text-xs text-stone-300 leading-relaxed">{item.detailedExplanation}</p>
                {item.exampleTiles && (
                  <div className="pt-1">
                    <TileRow notation={item.exampleTiles} size="xs" showLabel={showTileLabels} />
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
