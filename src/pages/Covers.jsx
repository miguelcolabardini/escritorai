import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Palette, Loader2, RefreshCw, Check, Download } from 'lucide-react';
import { toast } from 'sonner';

const styles = ['Minimalista', 'Dramático', 'Ilustrado', 'Fotográfico', 'Fantasia', 'Noir', 'Colorido vibrante'];
const moods = ['Sombrio', 'Aventureiro', 'Romântico', 'Misterioso', 'Épico'];

export default function Covers() {
  const queryClient = useQueryClient();
  const [selectedBook, setSelectedBook] = useState('');
  const [authorName, setAuthorName] = useState('');
  const [synopsis, setSynopsis] = useState('');
  const [style, setStyle] = useState('');
  const [mood, setMood] = useState('');
  const [generatedCovers, setGeneratedCovers] = useState([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedCover, setSelectedCover] = useState(null);

  const { data: books = [] } = useQuery({ queryKey: ['books'], queryFn: () => base44.entities.Book.list() });
  const currentBook = books.find(b => b.id === selectedBook);

  const generateCovers = async () => {
    if (!currentBook) return;
    setIsGenerating(true);
    setGeneratedCovers([]);

    const prompt = `Book cover design for "${currentBook.title}" by ${authorName || 'Author'}. Genre: ${currentBook.genre}. Style: ${style || 'modern'}. Mood: ${mood || 'dramatic'}. Synopsis: ${synopsis || currentBook.synopsis || currentBook.title}. Professional book cover, high quality, typography, editorial design.`;
    
    const covers = [];
    for (let i = 0; i < 3; i++) {
      const result = await base44.integrations.Core.GenerateImage({
        prompt: `${prompt} Variation ${i + 1} with different composition.`,
      });
      covers.push(result.url);
    }
    setGeneratedCovers(covers);
    setIsGenerating(false);
  };

  const selectCover = async (url) => {
    setSelectedCover(url);
    if (currentBook) {
      await base44.entities.Book.update(currentBook.id, { cover_url: url });
      queryClient.invalidateQueries({ queryKey: ['books'] });
      toast.success('Capa selecionada!');
    }
  };

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Capas & Visual</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Generator */}
        <Card className="p-6">
          <div className="flex items-center gap-2 mb-5">
            <Palette className="w-5 h-5 text-primary" />
            <h2 className="font-semibold">Gerador de Capa</h2>
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Livro</Label>
              <Select value={selectedBook} onValueChange={v => { setSelectedBook(v); const b = books.find(x => x.id === v); if (b) setSynopsis(b.synopsis || ''); }}>
                <SelectTrigger><SelectValue placeholder="Selecione um livro" /></SelectTrigger>
                <SelectContent>{books.map(b => <SelectItem key={b.id} value={b.id}>{b.title}</SelectItem>)}</SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Nome do autor</Label>
              <Input value={authorName} onChange={e => setAuthorName(e.target.value)} placeholder="Seu nome" />
            </div>

            <div className="space-y-2">
              <Label>Sinopse curta</Label>
              <Textarea value={synopsis} onChange={e => setSynopsis(e.target.value)} placeholder="Para contexto da IA..." />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Estilo visual</Label>
                <Select value={style} onValueChange={setStyle}>
                  <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
                  <SelectContent>{styles.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Clima/tom</Label>
                <Select value={mood} onValueChange={setMood}>
                  <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
                  <SelectContent>{moods.map(m => <SelectItem key={m} value={m}>{m}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>

            <Button onClick={generateCovers} disabled={isGenerating || !selectedBook} className="w-full gap-2 bg-primary hover:bg-primary/90">
              {isGenerating ? <><Loader2 className="w-4 h-4 animate-spin" /> Gerando capas...</> : <><Palette className="w-4 h-4" /> Gerar capa com IA</>}
            </Button>
          </div>
        </Card>

        {/* Preview */}
        <div className="space-y-4">
          {selectedCover && (
            <Card className="p-6">
              <h2 className="font-semibold mb-4">Capa selecionada</h2>
              <div className="aspect-[2/3] bg-muted rounded-lg overflow-hidden max-w-xs mx-auto">
                <img src={selectedCover} alt="Capa" className="w-full h-full object-cover" />
              </div>
              <div className="flex gap-2 mt-4 justify-center">
                <a href={selectedCover} download target="_blank" rel="noopener noreferrer">
                  <Button variant="outline" size="sm" className="gap-1.5">
                    <Download className="w-3.5 h-3.5" /> Baixar
                  </Button>
                </a>
              </div>
            </Card>
          )}

          {generatedCovers.length > 0 && (
            <Card className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold">Opções geradas</h2>
                <Button variant="outline" size="sm" onClick={generateCovers} disabled={isGenerating} className="gap-1.5">
                  <RefreshCw className="w-3.5 h-3.5" /> Gerar mais
                </Button>
              </div>
              <div className="grid grid-cols-3 gap-3">
                {generatedCovers.map((url, i) => (
                  <button key={i} onClick={() => selectCover(url)} className="aspect-[2/3] rounded-lg overflow-hidden border-2 border-transparent hover:border-primary transition-all relative group">
                    <img src={url} alt={`Opção ${i + 1}`} className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-primary/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <Check className="w-8 h-8 text-white" />
                    </div>
                  </button>
                ))}
              </div>
            </Card>
          )}

          {!selectedCover && generatedCovers.length === 0 && (
            <Card className="p-10 text-center">
              <Palette className="w-12 h-12 mx-auto text-muted-foreground/30 mb-3" />
              <p className="text-muted-foreground text-sm">Gere capas com IA para o seu livro.</p>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}