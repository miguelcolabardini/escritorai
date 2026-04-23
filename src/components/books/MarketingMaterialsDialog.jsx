import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Textarea } from '@/components/ui/textarea';
import { Loader2, Sparkles, Copy, RefreshCw, Check } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';

const SECTIONS = [
  { key: 'sinopse_amazon', label: 'Sinopse Amazon', description: 'Sinopse completa ~300 palavras para Amazon' },
  { key: 'blurb', label: 'Blurb', description: 'Texto curto ~50 palavras para capa' },
  { key: 'pitch', label: 'Pitch editora', description: 'Pitch de 1 parágrafo para editoras' },
  { key: 'titulos', label: 'Títulos', description: '20 opções de título rankeadas' },
  { key: 'keywords', label: 'Palavras-chave', description: '10 palavras-chave para Amazon KDP' },
  { key: 'categorias', label: 'Categorias', description: 'Categorias sugeridas para publicação' },
];

function CopyableTextarea({ text, onRegenerate, loading }) {
  const [copied, setCopied] = useState(false);
  const [edited, setEdited] = useState(text);

  React.useEffect(() => { setEdited(text); }, [text]);

  const copy = async () => {
    await navigator.clipboard.writeText(edited);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    toast.success('Copiado!');
  };

  return (
    <div className="space-y-2">
      <Textarea
        value={edited}
        onChange={e => setEdited(e.target.value)}
        className="min-h-[120px] text-sm leading-relaxed resize-none"
      />
      <div className="flex gap-2">
        <Button size="sm" variant="outline" className="gap-1.5 text-xs" onClick={copy}>
          {copied ? <Check className="w-3 h-3 text-green-600" /> : <Copy className="w-3 h-3" />}
          {copied ? 'Copiado!' : 'Copiar'}
        </Button>
        <Button size="sm" variant="outline" className="gap-1.5 text-xs" onClick={onRegenerate} disabled={loading}>
          {loading ? <Loader2 className="w-3 h-3 animate-spin" /> : <RefreshCw className="w-3 h-3" />}
          Regenerar
        </Button>
      </div>
    </div>
  );
}

export default function MarketingMaterialsDialog({ open, onOpenChange, book, chapters = [] }) {
  const [results, setResults] = useState({});
  const [loading, setLoading] = useState({});
  const [generated, setGenerated] = useState(false);

  const bookContent = chapters.slice(0, 5).map(c => `${c.title}:\n${(c.content || '').replace(/<[^>]+>/g, '').slice(0, 800)}`).join('\n\n');

  const generateSection = async (key, label) => {
    setLoading(l => ({ ...l, [key]: true }));
    const prompts = {
      sinopse_amazon: `Com base neste livro, escreva uma sinopse envolvente de 300 palavras para Amazon, com ganchos emocionais e spoilers mínimos.`,
      blurb: `Escreva um blurb de 50 palavras para a capa deste livro. Deve ser impactante, misterioso e deixar o leitor querendo mais.`,
      pitch: `Escreva um pitch de 1 parágrafo para enviar a editoras. Deve incluir: premissa, público-alvo, diferencial e apelo comercial.`,
      titulos: `Gere 20 opções de títulos para este livro, rankeadas por apelo comercial. Para cada um, uma linha explicando o ângulo.`,
      keywords: `Liste 10 palavras-chave otimizadas para Amazon KDP para este livro, considerando gênero, tema e público.`,
      categorias: `Sugira as melhores categorias e subcategorias para publicar este livro na Amazon e outras plataformas.`,
    };
    const result = await base44.integrations.Core.InvokeLLM({
      prompt: `Livro: "${book.title}" — Gênero: ${book.genre}\nSinopse original: ${book.synopsis || 'não fornecida'}\nTrecho do conteúdo:\n${bookContent}\n\n${prompts[key]}`,
    });
    setResults(r => ({ ...r, [key]: result }));
    setLoading(l => ({ ...l, [key]: false }));
  };

  const generateAll = async () => {
    setGenerated(true);
    for (const s of SECTIONS) {
      await generateSection(s.key, s.label);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[85vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-secondary" />
            Materiais de Divulgação — {book?.title}
          </DialogTitle>
        </DialogHeader>

        {!generated ? (
          <div className="flex-1 flex flex-col items-center justify-center gap-4 py-8">
            <div className="text-5xl">✨</div>
            <h3 className="font-semibold text-lg font-playfair">Gerar materiais com IA</h3>
            <p className="text-muted-foreground text-sm text-center max-w-sm">
              A IA irá analisar seu livro e gerar sinopse para Amazon, blurb, pitch para editoras, títulos, palavras-chave e mais.
            </p>
            <Button onClick={generateAll} className="bg-primary hover:bg-primary/90 gap-2">
              <Sparkles className="w-4 h-4" /> Gerar tudo com IA
            </Button>
          </div>
        ) : (
          <Tabs defaultValue="sinopse_amazon" className="flex-1 flex flex-col overflow-hidden">
            <TabsList className="grid grid-cols-3 lg:grid-cols-6 h-auto gap-1 flex-shrink-0">
              {SECTIONS.map(s => (
                <TabsTrigger key={s.key} value={s.key} className="text-xs py-1.5 relative">
                  {s.label}
                  {loading[s.key] && <Loader2 className="w-2.5 h-2.5 animate-spin absolute top-1 right-1" />}
                </TabsTrigger>
              ))}
            </TabsList>
            <ScrollArea className="flex-1 mt-4">
              {SECTIONS.map(s => (
                <TabsContent key={s.key} value={s.key} className="mt-0 px-1">
                  <p className="text-xs text-muted-foreground mb-3">{s.description}</p>
                  {loading[s.key] ? (
                    <div className="flex items-center gap-2 text-sm text-muted-foreground py-4">
                      <Loader2 className="w-4 h-4 animate-spin" /> Gerando com IA...
                    </div>
                  ) : results[s.key] ? (
                    <CopyableTextarea
                      text={results[s.key]}
                      onRegenerate={() => generateSection(s.key, s.label)}
                      loading={loading[s.key]}
                    />
                  ) : (
                    <Button size="sm" variant="outline" className="gap-2" onClick={() => generateSection(s.key, s.label)}>
                      <Sparkles className="w-3 h-3" /> Gerar {s.label}
                    </Button>
                  )}
                </TabsContent>
              ))}
            </ScrollArea>
          </Tabs>
        )}
      </DialogContent>
    </Dialog>
  );
}