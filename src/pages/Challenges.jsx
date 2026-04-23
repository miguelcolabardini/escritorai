import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Swords, CheckCircle2, XCircle, Clock, Zap } from 'lucide-react';
import { toast } from 'sonner';
import { differenceInDays, format, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';

const CHALLENGE_TYPES = [
  { value: '7_dias', label: '7 Dias', description: 'Meta personalizada em 7 dias' },
  { value: '30_dias', label: '30 Dias (NaNoWriMo)', description: '50.000 palavras em 30 dias' },
  { value: 'capitulos', label: 'Desafio de capítulos', description: 'Concluir X capítulos em Y dias' },
  { value: 'personalizado', label: 'Personalizado', description: 'Você define meta e prazo' },
];

export default function Challenges() {
  const queryClient = useQueryClient();
  const [showDialog, setShowDialog] = useState(false);
  const [form, setForm] = useState({ title: '', type: '7_dias', word_goal: 10000, chapter_goal: 0, start_date: new Date().toISOString().split('T')[0], end_date: '' });

  const { data: challenges = [] } = useQuery({
    queryKey: ['challenges'],
    queryFn: () => base44.entities.Challenge.list('-created_date'),
  });

  const { data: books = [] } = useQuery({
    queryKey: ['books'],
    queryFn: () => base44.entities.Book.list(),
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Challenge.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['challenges'] });
      setShowDialog(false);
      toast.success('Desafio criado! Vamos lá! 🔥');
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Challenge.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['challenges'] });
      toast.success('Desafio atualizado!');
    },
  });

  const handleTypeChange = (type) => {
    const today = new Date().toISOString().split('T')[0];
    let endDate = '';
    let wordGoal = form.word_goal;
    if (type === '7_dias') { endDate = new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0]; wordGoal = 10000; }
    if (type === '30_dias') { endDate = new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0]; wordGoal = 50000; }
    setForm(f => ({ ...f, type, end_date: endDate, word_goal: wordGoal }));
  };

  const active = challenges.filter(c => c.status === 'ativo');
  const history = challenges.filter(c => c.status !== 'ativo');

  return (
    <div className="p-6 lg:p-8 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-3">
          <Swords className="w-7 h-7 text-secondary" />
          <h1 className="text-2xl font-bold font-playfair">Desafios</h1>
        </div>
        <Button onClick={() => setShowDialog(true)} className="gap-2 bg-primary hover:bg-primary/90">
          <Plus className="w-4 h-4" /> Novo desafio
        </Button>
      </div>
      <p className="text-muted-foreground mb-8">Supere seus limites com metas de escrita</p>

      {/* Active challenges */}
      {active.length > 0 && (
        <div className="space-y-4 mb-8">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Desafios ativos</h2>
          {active.map(ch => {
            const progress = ch.word_goal > 0 ? Math.min(100, Math.round((ch.words_written / ch.word_goal) * 100)) : 0;
            const daysLeft = differenceInDays(parseISO(ch.end_date), new Date());
            return (
              <Card key={ch.id} className="p-5 border-primary/30 bg-primary/5">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-semibold">{ch.title}</h3>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Até {format(parseISO(ch.end_date), "dd 'de' MMM", { locale: ptBR })} · {daysLeft > 0 ? `${daysLeft} dias restantes` : 'Último dia!'}
                    </p>
                  </div>
                  <Badge className="bg-primary/10 text-primary text-xs flex items-center gap-1">
                    <Zap className="w-3 h-3" /> Em andamento
                  </Badge>
                </div>
                <Progress value={progress} className="h-2 mb-2" />
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>{(ch.words_written || 0).toLocaleString()} / {ch.word_goal?.toLocaleString()} palavras</span>
                  <span className="font-medium text-primary">{progress}%</span>
                </div>
                <div className="flex gap-2 mt-4">
                  <Button size="sm" variant="outline" className="text-xs gap-1" onClick={() => updateMutation.mutate({ id: ch.id, data: { status: 'concluido' } })}>
                    <CheckCircle2 className="w-3 h-3 text-green-600" /> Concluir
                  </Button>
                  <Button size="sm" variant="ghost" className="text-xs text-destructive" onClick={() => updateMutation.mutate({ id: ch.id, data: { status: 'abandonado' } })}>
                    <XCircle className="w-3 h-3" /> Abandonar
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* History */}
      {history.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Histórico</h2>
          {history.map(ch => {
            const progress = ch.word_goal > 0 ? Math.min(100, Math.round((ch.words_written / ch.word_goal) * 100)) : 0;
            return (
              <Card key={ch.id} className="p-4 flex items-center gap-4">
                {ch.status === 'concluido'
                  ? <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0" />
                  : <XCircle className="w-5 h-5 text-muted-foreground/40 flex-shrink-0" />
                }
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{ch.title}</p>
                  <p className="text-xs text-muted-foreground">{(ch.words_written || 0).toLocaleString()} / {ch.word_goal?.toLocaleString()} palavras · {progress}%</p>
                </div>
                <Badge variant="outline" className={`text-xs flex-shrink-0 ${ch.status === 'concluido' ? 'border-green-500 text-green-600' : 'text-muted-foreground'}`}>
                  {ch.status === 'concluido' ? 'Concluído' : 'Abandonado'}
                </Badge>
              </Card>
            );
          })}
        </div>
      )}

      {challenges.length === 0 && (
        <Card className="p-12 text-center">
          <Swords className="w-14 h-14 mx-auto text-muted-foreground/20 mb-4" />
          <h3 className="font-semibold text-lg mb-2">Nenhum desafio ainda</h3>
          <p className="text-muted-foreground text-sm mb-4">Crie um desafio de escrita e supere seus limites!</p>
          <Button onClick={() => setShowDialog(true)} className="gap-2 bg-primary hover:bg-primary/90"><Plus className="w-4 h-4" /> Criar desafio</Button>
        </Card>
      )}

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>Novo desafio</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div>
              <Label className="text-xs">Tipo de desafio</Label>
              <div className="grid grid-cols-2 gap-2 mt-1.5">
                {CHALLENGE_TYPES.map(t => (
                  <button
                    key={t.value}
                    onClick={() => handleTypeChange(t.value)}
                    className={`p-3 text-left rounded-lg border text-xs transition-all ${form.type === t.value ? 'border-primary bg-primary/5 text-primary' : 'border-border hover:border-primary/40'}`}
                  >
                    <p className="font-semibold">{t.label}</p>
                    <p className="text-muted-foreground mt-0.5 leading-tight">{t.description}</p>
                  </button>
                ))}
              </div>
            </div>
            <div>
              <Label className="text-xs">Nome do desafio</Label>
              <Input className="mt-1" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} placeholder="Ex: Sprint de novembro..." />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-xs">Meta de palavras</Label>
                <Input className="mt-1" type="number" value={form.word_goal} onChange={e => setForm(f => ({ ...f, word_goal: +e.target.value }))} />
              </div>
              <div>
                <Label className="text-xs">Data de término</Label>
                <Input className="mt-1" type="date" value={form.end_date} onChange={e => setForm(f => ({ ...f, end_date: e.target.value }))} />
              </div>
            </div>
            <div>
              <Label className="text-xs">Livro relacionado (opcional)</Label>
              <Select value={form.book_id || ''} onValueChange={v => setForm(f => ({ ...f, book_id: v }))}>
                <SelectTrigger className="mt-1"><SelectValue placeholder="Nenhum" /></SelectTrigger>
                <SelectContent>
                  {books.map(b => <SelectItem key={b.id} value={b.id}>{b.title}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <Button onClick={() => createMutation.mutate({ ...form, start_date: new Date().toISOString().split('T')[0] })} className="w-full bg-primary hover:bg-primary/90" disabled={!form.title || !form.end_date || createMutation.isPending}>
              {createMutation.isPending ? 'Criando...' : '🔥 Aceitar desafio'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}