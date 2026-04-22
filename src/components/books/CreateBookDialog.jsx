import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Loader2 } from 'lucide-react';

const genres = ['Romance', 'Fantasia', 'Ficção Científica', 'Terror', 'Thriller', 'Não-ficção', 'Autoajuda', 'Infantil', 'Outro'];

export default function CreateBookDialog({ open, onOpenChange, onSubmit, isLoading }) {
  const [form, setForm] = useState({
    title: '', genre: '', synopsis: '', target_audience: '',
    word_goal: 80000, target_date: '', is_series: false, series_name: '', series_volume: 1,
    status: 'Rascunho', total_words: 0,
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(form);
  };

  const update = (field, value) => setForm(prev => ({ ...prev, [field]: value }));

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl">Criar novo livro</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div className="space-y-2">
            <Label>Título *</Label>
            <Input placeholder="O título da sua obra" value={form.title} onChange={e => update('title', e.target.value)} required />
          </div>

          <div className="space-y-2">
            <Label>Gênero *</Label>
            <Select value={form.genre} onValueChange={v => update('genre', v)} required>
              <SelectTrigger><SelectValue placeholder="Selecione o gênero" /></SelectTrigger>
              <SelectContent>
                {genres.map(g => <SelectItem key={g} value={g}>{g}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Sinopse</Label>
            <Textarea placeholder="Do que trata sua história?" value={form.synopsis} onChange={e => update('synopsis', e.target.value)} />
          </div>

          <div className="space-y-2">
            <Label>Público-alvo</Label>
            <Input placeholder="Ex: Jovens adultos, 18-30 anos" value={form.target_audience} onChange={e => update('target_audience', e.target.value)} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Meta de palavras</Label>
              <Input type="number" value={form.word_goal} onChange={e => update('word_goal', parseInt(e.target.value) || 0)} />
            </div>
            <div className="space-y-2">
              <Label>Data alvo</Label>
              <Input type="date" value={form.target_date} onChange={e => update('target_date', e.target.value)} />
            </div>
          </div>

          <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
            <Switch checked={form.is_series} onCheckedChange={v => update('is_series', v)} />
            <Label className="text-sm">Faz parte de uma série?</Label>
          </div>

          {form.is_series && (
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Nome da série</Label>
                <Input value={form.series_name} onChange={e => update('series_name', e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Volume</Label>
                <Input type="number" value={form.series_volume} onChange={e => update('series_volume', parseInt(e.target.value) || 1)} />
              </div>
            </div>
          )}

          <Button type="submit" className="w-full bg-primary hover:bg-primary/90" disabled={isLoading || !form.title || !form.genre}>
            {isLoading ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Criando...</> : 'Criar projeto'}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}