import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { RefreshCw, Quote } from 'lucide-react';
import { Loader2 } from 'lucide-react';

export default function QuoteOfDay({ genre }) {
  const [quote, setQuote] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchQuote = async () => {
    setLoading(true);
    const result = await base44.integrations.Core.InvokeLLM({
      prompt: `Retorne uma citação inspiradora de um escritor famoso${genre ? `, preferencialmente sobre o gênero ${genre} ou relacionada à escrita criativa` : ' sobre escrita, literatura ou criatividade'}. 
A citação deve ser real e verificável. Retorne apenas o JSON pedido.`,
      response_json_schema: {
        type: 'object',
        properties: {
          text: { type: 'string', description: 'A citação em português' },
          author: { type: 'string', description: 'Nome do autor da citação' },
        }
      }
    });
    setQuote(result);
    setLoading(false);
  };

  useEffect(() => {
    fetchQuote();
  }, []);

  return (
    <div className="relative rounded-xl border border-secondary/30 bg-secondary/5 p-5">
      <Quote className="absolute top-4 right-4 w-8 h-8 text-secondary/20" />
      {loading ? (
        <div className="flex items-center gap-2 text-sm text-muted-foreground py-2">
          <Loader2 className="w-4 h-4 animate-spin" /> Buscando citação...
        </div>
      ) : quote ? (
        <div>
          <p className="text-sm leading-relaxed italic text-foreground/80 pr-8">"{quote.text}"</p>
          <p className="text-xs font-medium text-secondary mt-3">— {quote.author}</p>
        </div>
      ) : null}
      <Button
        size="sm"
        variant="ghost"
        className="mt-3 h-7 text-xs text-muted-foreground gap-1.5 px-2"
        onClick={fetchQuote}
        disabled={loading}
      >
        <RefreshCw className="w-3 h-3" /> Nova citação
      </Button>
    </div>
  );
}