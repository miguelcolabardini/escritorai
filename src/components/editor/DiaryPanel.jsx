import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Loader2, Sparkles, BookHeart } from 'lucide-react';
import { toast } from 'sonner';
import { format, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';

const MOODS = [
  { key: 'inspirado',   emoji: '😊', label: 'Inspirado',    color: 'border-emerald-400 bg-emerald-50 text-emerald-700' },
  { key: 'neutro',      emoji: '😐', label: 'Neutro',       color: 'border-slate-300 bg-slate-50 text-slate-600' },
  { key: 'bloqueado',   emoji: '😔', label: 'Bloqueado',    color: 'border-amber-400 bg-amber-50 text-amber-700' },
  { key: 'em_chamas',  emoji: '🔥', label: 'Em chamas',    color: 'border-red-400 bg-red-50 text-red-700' },
];

const DAYS_PT = ['Domingo','Segunda','Terça','Quarta','Quinta','Sexta','Sábado'];

export default function DiaryPanel({ bookId, todayWords }) {
  const queryClient = useQueryClient();
  const today = new Date().toISOString().split('T')[0];
  const [mood, setMood] = useState('');
  const [note, setNote] = useState('');
  const [insight, setInsight] = useState(null);
  const [loadingInsight, setLoadingInsight] = useState(false);
  const [aiQuestion, setAiQuestion] = useState('');

  const { data: entries = [] } = useQuery({
    queryKey: ['diary', bookId],
    queryFn: () => base44.entities.DiaryEntry.filter({ book_id: bookId }, '-date', 30),
    enabled: !!bookId,
  });

  const todayEntry = entries.find(e => e.date === today);

  // Pre-fill if today already has entry
  useEffect(() => {
    if (todayEntry) {
      setMood(todayEntry.mood || '');
      setNote(todayEntry.note || '');
    }
  }, [todayEntry]);

  // AI opening question
  useEffect(() => {
    const questions = [
      'Como você está se sentindo em relação ao livro hoje?',
      'O que está inspirando você agora?',
      'Quais cenas estão na sua cabeça hoje?',
      'Qual é o maior desafio do livro agora?',
      'O que você descobriu sobre sua história hoje?',
    ];
    setAiQuestion(questions[Math.floor(Math.random() * questions.length)]);
  }, []);

  const saveMutation = useMutation({
    mutationFn: async (data) => {
      if (todayEntry) {
        return base44.entities.DiaryEntry.update(todayEntry.id, data);
      }
      return base44.entities.DiaryEntry.create({
        ...data,
        book_id: bookId,
        date: today,
        hour: new Date().getHours(),
        day_of_week: DAYS_PT[new Date().getDay()],
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['diary', bookId] });
      toast.success('Diário salvo!');
    },
  });

  const handleSave = () => {
    if (!mood) { toast.error('Selecione seu humor antes de salvar'); return; }
    saveMutation.mutate({ mood, note, words_written: todayWords || 0 });
  };

  const generateInsight = async () => {
    setLoadingInsight(true);
    const data = entries.map(e => ({
      data: e.date,
      dia: e.day_of_week,
      hora: e.hour,
      humor: e.mood,
      palavras: e.words_written,
    }));
    const result = await base44.integrations.Core.InvokeLLM({
      prompt: `Analise estes registros do diário de um escritor e gere um insight personalizado sobre seus padrões de produtividade.
Dados dos últimos dias:
${JSON.stringify(data, null, 2)}

Identifique:
- Quais dias da semana ele escreve mais
- Em quais humores escreve mais palavras
- Horários mais produtivos
- Tendências e recomendações

Escreva em português brasileiro, tom encorajador, 3-4 frases, como se fosse um coach literário pessoal. Seja específico com os dados.`,
    });
    setInsight(result);
    setLoadingInsight(false);
  };

  const moodColors = {
    'inspirado': 'bg-emerald-100 text-emerald-700',
    'neutro': 'bg-slate-100 text-slate-600',
    'bloqueado': 'bg-amber-100 text-amber-700',
    'em_chamas': 'bg-red-100 text-red-700',
  };

  return (
    <ScrollArea className="h-full">
      <div className="p-4 space-y-5">

        {/* Today's entry */}
        <div>
          <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wide mb-3">
            Hoje · {format(new Date(), "d 'de' MMMM", { locale: ptBR })}
          </p>

          {/* AI question */}
          <div className="rounded-lg bg-primary/5 border border-primary/20 p-3 mb-4">
            <p className="text-xs text-primary/80 italic">💬 {aiQuestion}</p>
          </div>

          {/* Mood picker */}
          <p className="text-xs font-medium mb-2">Como você está hoje?</p>
          <div className="grid grid-cols-2 gap-2 mb-3">
            {MOODS.map(m => (
              <button
                key={m.key}
                onClick={() => setMood(m.key)}
                className={`rounded-lg border-2 p-2 text-xs font-medium transition-all flex items-center gap-1.5
                  ${mood === m.key ? m.color + ' ring-2 ring-offset-1 ring-primary/30' : 'border-border hover:border-primary/30'}`}
              >
                <span className="text-base">{m.emoji}</span>
                {m.label}
              </button>
            ))}
          </div>

          {/* Note */}
          <Textarea
            value={note}
            onChange={e => setNote(e.target.value)}
            placeholder="Escreva livremente sobre sua sessão de hoje..."
            className="min-h-[90px] text-xs resize-none"
          />

          <div className="flex items-center justify-between mt-2">
            <span className="text-[10px] text-muted-foreground">{todayWords || 0} palavras hoje</span>
            <Button size="sm" onClick={handleSave} disabled={saveMutation.isPending} className="h-7 text-xs bg-primary hover:bg-primary/90">
              {saveMutation.isPending ? <Loader2 className="w-3 h-3 animate-spin" /> : 'Salvar'}
            </Button>
          </div>
        </div>

        {/* AI Insight (after 7+ entries) */}
        {entries.length >= 7 && (
          <div className="border border-secondary/30 rounded-lg p-3 bg-secondary/5">
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="w-3.5 h-3.5 text-secondary" />
              <p className="text-xs font-semibold text-secondary">Insight da IA</p>
            </div>
            {insight ? (
              <p className="text-xs leading-relaxed text-foreground/80">{insight}</p>
            ) : (
              <>
                <p className="text-xs text-muted-foreground mb-2">
                  Você tem {entries.length} registros. Quer saber quando você escreve melhor?
                </p>
                <Button
                  size="sm"
                  variant="outline"
                  className="w-full h-7 text-xs gap-1.5 border-secondary/40 text-secondary hover:bg-secondary/10"
                  onClick={generateInsight}
                  disabled={loadingInsight}
                >
                  {loadingInsight ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
                  {loadingInsight ? 'Analisando padrões...' : 'Analisar meus padrões'}
                </Button>
              </>
            )}
          </div>
        )}

        {/* Recent entries */}
        {entries.length > 0 && (
          <div>
            <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wide mb-2">Histórico recente</p>
            <div className="space-y-2">
              {entries.slice(0, 7).map(entry => {
                const moodDef = MOODS.find(m => m.key === entry.mood);
                return (
                  <div key={entry.id} className="flex items-center gap-2.5 py-1.5 border-b border-border/50 last:border-0">
                    <span className="text-base">{moodDef?.emoji || '📝'}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-[11px] font-medium">
                        {entry.day_of_week} · {format(parseISO(entry.date), "d MMM", { locale: ptBR })}
                      </p>
                      {entry.note && <p className="text-[10px] text-muted-foreground truncate">{entry.note}</p>}
                    </div>
                    <span className="text-[10px] text-muted-foreground flex-shrink-0">{(entry.words_written || 0).toLocaleString()} p.</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {entries.length === 0 && (
          <div className="text-center py-6">
            <BookHeart className="w-10 h-10 mx-auto text-muted-foreground/20 mb-2" />
            <p className="text-xs text-muted-foreground">Nenhum registro ainda.<br />Comece pelo humor de hoje!</p>
          </div>
        )}
      </div>
    </ScrollArea>
  );
}