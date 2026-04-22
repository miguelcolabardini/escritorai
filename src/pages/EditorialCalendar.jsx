import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { ChevronLeft, ChevronRight, Plus, Bell, Target, Calendar } from 'lucide-react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, addMonths, subMonths, isSameDay, isToday } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { toast } from 'sonner';

export default function EditorialCalendar() {
  const queryClient = useQueryClient();
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [showAlertDialog, setShowAlertDialog] = useState(false);
  const [alertForm, setAlertForm] = useState({ type: 'Lembrete', message: '', trigger_date: '', recurrence: 'Única', urgency: 'green' });

  const { data: alerts = [] } = useQuery({
    queryKey: ['alerts'],
    queryFn: () => base44.entities.Alert.list('-trigger_date'),
  });

  const { data: sessions = [] } = useQuery({
    queryKey: ['all-sessions'],
    queryFn: () => base44.entities.WritingSession.list('-date', 100),
  });

  const { data: goals = [] } = useQuery({
    queryKey: ['goals'],
    queryFn: () => base44.entities.Goal.list('-created_date'),
  });

  const createAlertMutation = useMutation({
    mutationFn: (data) => base44.entities.Alert.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['alerts'] });
      setShowAlertDialog(false);
      toast.success('Alerta criado!');
    },
  });

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });

  // Pad start
  const startPad = monthStart.getDay();
  const paddedDays = [...Array(startPad).fill(null), ...days];

  const getSessionsForDay = (date) => {
    const dateStr = format(date, 'yyyy-MM-dd');
    return sessions.filter(s => s.date === dateStr);
  };

  const getDayWords = (date) => {
    return getSessionsForDay(date).reduce((sum, s) => sum + (s.words_written || 0), 0);
  };

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Agenda Editorial</h1>
        <Button onClick={() => setShowAlertDialog(true)} className="gap-2 bg-primary hover:bg-primary/90">
          <Plus className="w-4 h-4" /> Criar alerta
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Calendar */}
        <div className="lg:col-span-2">
          <Card className="p-6">
            <div className="flex items-center justify-between mb-6">
              <Button variant="ghost" size="icon" onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}>
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <h2 className="font-semibold capitalize">{format(currentMonth, 'MMMM yyyy', { locale: ptBR })}</h2>
              <Button variant="ghost" size="icon" onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}>
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>

            <div className="grid grid-cols-7 gap-1 mb-2">
              {['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'].map(d => (
                <div key={d} className="text-center text-xs font-medium text-muted-foreground py-2">{d}</div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1">
              {paddedDays.map((day, i) => {
                if (!day) return <div key={`pad-${i}`} />;
                const words = getDayWords(day);
                const hasWords = words > 0;
                return (
                  <div
                    key={day.toISOString()}
                    className={`aspect-square p-1.5 rounded-lg text-center flex flex-col items-center justify-center text-sm transition-colors
                      ${isToday(day) ? 'ring-2 ring-primary' : ''}
                      ${hasWords ? 'bg-emerald-50 text-emerald-700' : 'hover:bg-muted'}
                    `}
                  >
                    <span className="text-xs font-medium">{format(day, 'd')}</span>
                    {hasWords && <span className="text-[10px] mt-0.5">{words}</span>}
                  </div>
                );
              })}
            </div>
          </Card>
        </div>

        {/* Side panel */}
        <div className="space-y-4">
          {/* Today's goals */}
          <Card className="p-5">
            <div className="flex items-center gap-2 mb-3">
              <Target className="w-4 h-4 text-primary" />
              <h3 className="font-semibold text-sm">Metas</h3>
            </div>
            {goals.length === 0 ? (
              <p className="text-xs text-muted-foreground">Nenhuma meta configurada.</p>
            ) : (
              <div className="space-y-2">
                {goals.slice(0, 5).map(goal => (
                  <div key={goal.id} className="flex items-center justify-between text-sm">
                    <span>{goal.type}</span>
                    <Badge variant="outline">{goal.word_count} palavras</Badge>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Upcoming alerts */}
          <Card className="p-5">
            <div className="flex items-center gap-2 mb-3">
              <Bell className="w-4 h-4 text-primary" />
              <h3 className="font-semibold text-sm">Próximos alertas</h3>
            </div>
            {alerts.length === 0 ? (
              <p className="text-xs text-muted-foreground">Nenhum alerta.</p>
            ) : (
              <div className="space-y-2">
                {alerts.slice(0, 5).map(alert => (
                  <div key={alert.id} className="p-2 rounded bg-muted/50 text-xs">
                    <p className="font-medium">{alert.message}</p>
                    <p className="text-muted-foreground mt-0.5">{alert.type}</p>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>

      <Dialog open={showAlertDialog} onOpenChange={setShowAlertDialog}>
        <DialogContent>
          <DialogHeader><DialogTitle>Criar alerta</DialogTitle></DialogHeader>
          <form onSubmit={e => { e.preventDefault(); createAlertMutation.mutate(alertForm); }} className="space-y-4">
            <div className="space-y-2">
              <Label>Tipo</Label>
              <Select value={alertForm.type} onValueChange={v => setAlertForm(f => ({ ...f, type: v }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {['Meta de palavras', 'Prazo de capítulo', 'Revisão', 'Lembrete'].map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Mensagem</Label>
              <Textarea value={alertForm.message} onChange={e => setAlertForm(f => ({ ...f, message: e.target.value }))} required />
            </div>
            <div className="space-y-2">
              <Label>Data e hora</Label>
              <Input type="datetime-local" value={alertForm.trigger_date} onChange={e => setAlertForm(f => ({ ...f, trigger_date: e.target.value }))} />
            </div>
            <div className="space-y-2">
              <Label>Recorrência</Label>
              <Select value={alertForm.recurrence} onValueChange={v => setAlertForm(f => ({ ...f, recurrence: v }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {['Única', 'Diária', 'Semanal'].map(r => <SelectItem key={r} value={r}>{r}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <Button type="submit" className="w-full bg-primary hover:bg-primary/90" disabled={createAlertMutation.isPending}>Criar alerta</Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}