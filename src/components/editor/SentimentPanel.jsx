import React, { useState, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Heart, Zap, CloudRain, Smile, Loader2, RefreshCw, Info } from 'lucide-react';
import { base44 } from '@/api/base44Client';

const SENTIMENT_CONFIG = {
  alegre:   { label: 'Alegre',   color: 'bg-amber-50 border-l-amber-400',   badge: 'bg-amber-100 text-amber-700',   dot: 'bg-amber-400',   icon: Smile },
  triste:   { label: 'Triste',   color: 'bg-blue-50 border-l-blue-400',     badge: 'bg-blue-100 text-blue-700',     dot: 'bg-blue-400',    icon: CloudRain },
  tenso:    { label: 'Tenso',    color: 'bg-red-50 border-l-red-400',       badge: 'bg-red-100 text-red-700',       dot: 'bg-red-400',     icon: Zap },
  romântico:{ label: 'Romântico',color: 'bg-pink-50 border-l-pink-400',     badge: 'bg-pink-100 text-pink-700',     dot: 'bg-pink-400',    icon: Heart },
  neutro:   { label: 'Neutro',   color: 'bg-gray-50 border-l-gray-300',     badge: 'bg-gray-100 text-gray-600',     dot: 'bg-gray-300',    icon: null },
};

// Dark mode safe colors (inline styles as fallback for dynamic values)
const SENTIMENT_BG_DARK = {
  alegre:    'rgba(251,191,36,0.08)',
  triste:    'rgba(96,165,250,0.08)',
  tenso:     'rgba(248,113,113,0.08)',
  romântico: 'rgba(244,114,182,0.08)',
  neutro:    'transparent',
};

export default function SentimentPanel({ chapterContent, chapterTitle }) {
  const [analysis, setAnalysis] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [highlightedIdx, setHighlightedIdx] = useState(null);

  const analyzeText = useCallback(async () => {
    const plainText = chapterContent?.replace(/<[^>]*>/g, '').trim();
    if (!plainText || plainText.length < 50) return;

    setIsLoading(true);
    setAnalysis(null);

    const paragraphs = plainText.split(/\n+/).filter(p => p.trim().length > 20).slice(0, 20);

    const result = await base44.integrations.Core.InvokeLLM({
      prompt: `Analise o tom emocional de cada parágrafo do trecho literário abaixo.
Para cada parágrafo, classifique o sentimento predominante em exatamente uma das categorias:
alegre, triste, tenso, romântico, neutro.

Também gere um resumo geral do ritmo emocional do capítulo (máx 2 frases).
Identifique se o ritmo está equilibrado ou se há desequilíbrios (ex: muito tenso, monótono, etc).

Texto:
${paragraphs.map((p, i) => `[${i}] ${p}`).join('\n\n')}`,
      response_json_schema: {
        type: 'object',
        properties: {
          summary: { type: 'string' },
          balance: { type: 'string', enum: ['equilibrado', 'muito tenso', 'muito alegre', 'muito triste', 'monótono', 'variado'] },
          paragraphs: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                index: { type: 'number' },
                sentiment: { type: 'string', enum: ['alegre', 'triste', 'tenso', 'romântico', 'neutro'] },
                snippet: { type: 'string' },
              }
            }
          }
        }
      }
    });

    setAnalysis({ ...result, paragraphsText: paragraphs });
    setIsLoading(false);
  }, [chapterContent]);

  const getSentimentCounts = () => {
    if (!analysis?.paragraphs) return {};
    return analysis.paragraphs.reduce((acc, p) => {
      acc[p.sentiment] = (acc[p.sentiment] || 0) + 1;
      return acc;
    }, {});
  };

  const counts = getSentimentCounts();
  const total = analysis?.paragraphs?.length || 0;

  return (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b border-border">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Heart className="w-4 h-4 text-pink-500" />
            <h3 className="font-semibold text-sm">Ritmo Emocional</h3>
          </div>
          <Button
            size="sm"
            variant="outline"
            className="h-7 px-2 gap-1 text-xs"
            onClick={analyzeText}
            disabled={isLoading || !chapterContent}
          >
            {isLoading ? <Loader2 className="w-3 h-3 animate-spin" /> : <RefreshCw className="w-3 h-3" />}
            {isLoading ? 'Analisando...' : analysis ? 'Reanalisar' : 'Analisar'}
          </Button>
        </div>

        {!analysis && !isLoading && (
          <p className="text-xs text-muted-foreground flex items-start gap-1.5">
            <Info className="w-3.5 h-3.5 mt-0.5 shrink-0" />
            Clique em "Analisar" para detectar o tom emocional de cada parágrafo e visualizar o ritmo da narrativa.
          </p>
        )}

        {/* Sentiment bar */}
        {analysis && total > 0 && (
          <div className="space-y-2">
            <p className="text-xs text-muted-foreground">{analysis.summary}</p>
            <div className="flex h-3 rounded-full overflow-hidden gap-px">
              {Object.entries(SENTIMENT_CONFIG).map(([key, cfg]) => {
                const pct = ((counts[key] || 0) / total) * 100;
                if (pct === 0) return null;
                return (
                  <div
                    key={key}
                    title={`${cfg.label}: ${Math.round(pct)}%`}
                    className={`${cfg.dot} transition-all`}
                    style={{ width: `${pct}%` }}
                  />
                );
              })}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {Object.entries(counts).map(([key, count]) => {
                const cfg = SENTIMENT_CONFIG[key];
                if (!cfg) return null;
                return (
                  <span key={key} className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${cfg.badge}`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
                    {cfg.label} ({count})
                  </span>
                );
              })}
            </div>
          </div>
        )}
      </div>

      <ScrollArea className="flex-1">
        <div className="p-3 space-y-1.5">
          {isLoading && (
            <div className="flex flex-col items-center justify-center py-10 gap-3">
              <Loader2 className="w-6 h-6 animate-spin text-primary" />
              <p className="text-xs text-muted-foreground">Lendo o tom emocional...</p>
            </div>
          )}

          {analysis?.paragraphs?.map((p, i) => {
            const cfg = SENTIMENT_CONFIG[p.sentiment] || SENTIMENT_CONFIG.neutro;
            const Icon = cfg.icon;
            const isHighlighted = highlightedIdx === i;

            return (
              <div
                key={i}
                onClick={() => setHighlightedIdx(isHighlighted ? null : i)}
                className={`border-l-2 rounded-r-lg p-2.5 cursor-pointer transition-all text-xs
                  ${isHighlighted ? 'ring-1 ring-primary/30' : 'hover:opacity-80'}
                  ${cfg.color}`}
                style={{ background: SENTIMENT_BG_DARK[p.sentiment] }}
              >
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-1.5">
                    {Icon && <Icon className="w-3 h-3 opacity-70" />}
                    <span className={`px-1.5 py-0.5 rounded-full text-xs font-semibold ${cfg.badge}`}>
                      {cfg.label}
                    </span>
                  </div>
                  <span className="text-muted-foreground opacity-60">§{p.index + 1}</span>
                </div>
                <p className="text-muted-foreground line-clamp-2 leading-relaxed">
                  {analysis.paragraphsText?.[p.index]?.slice(0, 120) || p.snippet}...
                </p>
              </div>
            );
          })}
        </div>
      </ScrollArea>
    </div>
  );
}