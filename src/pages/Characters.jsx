import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Plus, Users, Trash2, Pencil, Sparkles, Loader2, MessageCircle } from 'lucide-react';
import CharacterChatDialog from '../components/characters/CharacterChatDialog';
import { toast } from 'sonner';

const roles = ['Protagonista', 'Antagonista', 'Secundário', 'Figurante'];
const roleColors = {
  'Protagonista': 'bg-primary/10 text-primary',
  'Antagonista': 'bg-destructive/10 text-destructive',
  'Secundário': 'bg-secondary/10 text-secondary',
  'Figurante': 'bg-muted text-muted-foreground',
};

export default function Characters() {
  const queryClient = useQueryClient();
  const [showDialog, setShowDialog] = useState(false);
  const [editing, setEditing] = useState(null);
  const [selectedBook, setSelectedBook] = useState('');
  const [analyzing, setAnalyzing] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [chatChar, setChatChar] = useState(null);

  const [form, setForm] = useState({
    name: '', nicknames: '', age: '', role: 'Secundário', physical_description: '',
    personality: '', motivation: '', fear: '', secret: '', arc: '', relationships: '', notes: '', summary: '',
  });

  const { data: books = [] } = useQuery({ queryKey: ['books'], queryFn: () => base44.entities.Book.list() });
  
  const { data: characters = [] } = useQuery({
    queryKey: ['characters', selectedBook],
    queryFn: () => selectedBook ? base44.entities.Character.filter({ book_id: selectedBook }) : base44.entities.Character.list(),
  });

  const saveMutation = useMutation({
    mutationFn: (data) => editing
      ? base44.entities.Character.update(editing.id, data)
      : base44.entities.Character.create({ ...data, book_id: selectedBook }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['characters'] });
      setShowDialog(false);
      setEditing(null);
      resetForm();
      toast.success(editing ? 'Personagem atualizado!' : 'Personagem criado!');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Character.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['characters'] });
      toast.success('Personagem removido');
    },
  });

  const resetForm = () => setForm({
    name: '', nicknames: '', age: '', role: 'Secundário', physical_description: '',
    personality: '', motivation: '', fear: '', secret: '', arc: '', relationships: '', notes: '', summary: '',
  });

  const openEdit = (char) => {
    setEditing(char);
    setForm({ ...char });
    setShowDialog(true);
  };

  const analyzeCharacter = async (char) => {
    setAnalyzing(char.id);
    const prompt = `Analise este personagem de ficção e retorne inconsistências, sugestões para o arco e observações sobre diálogos.

Nome: ${char.name}
Papel: ${char.role}
Personalidade: ${char.personality}
Motivação: ${char.motivation}
Medo: ${char.fear}
Segredo: ${char.secret}
Arco: ${char.arc}`;
    
    const result = await base44.integrations.Core.InvokeLLM({
      prompt,
      response_json_schema: {
        type: 'object',
        properties: {
          inconsistencias: { type: 'array', items: { type: 'string' } },
          sugestoes_arco: { type: 'array', items: { type: 'string' } },
          observacoes_dialogos: { type: 'array', items: { type: 'string' } },
        },
      },
    });
    setAnalysis({ charId: char.id, ...result });
    setAnalyzing(null);
  };

  const update = (field, value) => setForm(prev => ({ ...prev, [field]: value }));

  return (
    <div className="p-6 lg:p-8 max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Personagens</h1>
        <div className="flex items-center gap-3">
          <Select value={selectedBook} onValueChange={setSelectedBook}>
            <SelectTrigger className="w-48"><SelectValue placeholder="Todos os livros" /></SelectTrigger>
            <SelectContent>
              <SelectItem value={null}>Todos</SelectItem>
              {books.map(b => <SelectItem key={b.id} value={b.id}>{b.title}</SelectItem>)}
            </SelectContent>
          </Select>
          <Button onClick={() => { resetForm(); setEditing(null); setShowDialog(true); }} className="gap-2 bg-primary hover:bg-primary/90" disabled={!selectedBook}>
            <Plus className="w-4 h-4" /> Novo personagem
          </Button>
        </div>
      </div>

      {characters.length === 0 ? (
        <Card className="p-10 text-center">
          <Users className="w-16 h-16 mx-auto text-muted-foreground/30 mb-4" />
          <h3 className="text-lg font-semibold mb-2">Nenhum personagem</h3>
          <p className="text-muted-foreground">Selecione um livro e crie seus personagens.</p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {characters.map(char => (
            <Card key={char.id} className="p-5">
              <div className="flex items-start gap-3">
                <Avatar className="h-12 w-12">
                  <AvatarFallback className="bg-primary/10 text-primary font-semibold">{char.name?.[0]?.toUpperCase()}</AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold truncate">{char.name}</h3>
                  <Badge className={`text-xs mt-1 ${roleColors[char.role] || ''}`}>{char.role}</Badge>
                  {char.summary && <p className="text-xs text-muted-foreground mt-2">{char.summary}</p>}
                </div>
              </div>
              <div className="flex gap-2 mt-4">
                <Button size="sm" variant="outline" className="gap-1 text-xs flex-1" onClick={() => openEdit(char)}>
                  <Pencil className="w-3 h-3" /> Editar
                </Button>
                <Button size="sm" variant="outline" className="gap-1 text-xs" onClick={() => analyzeCharacter(char)} disabled={analyzing === char.id}>
                  {analyzing === char.id ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />} IA
                </Button>
                <Button size="sm" variant="outline" className="gap-1 text-xs" onClick={() => setChatChar(char)}>
                  <MessageCircle className="w-3 h-3" />
                </Button>
                <Button size="sm" variant="ghost" className="text-destructive" onClick={() => deleteMutation.mutate(char.id)}>
                  <Trash2 className="w-3 h-3" />
                </Button>
              </div>
              {analysis?.charId === char.id && (
                <div className="mt-3 p-3 bg-muted/50 rounded-lg text-xs space-y-2">
                  {analysis.sugestoes_arco?.length > 0 && (
                    <div><p className="font-medium">Sugestões:</p>{analysis.sugestoes_arco.map((s, i) => <p key={i} className="text-muted-foreground">• {s}</p>)}</div>
                  )}
                  {analysis.inconsistencias?.length > 0 && (
                    <div><p className="font-medium text-destructive">Inconsistências:</p>{analysis.inconsistencias.map((s, i) => <p key={i} className="text-muted-foreground">• {s}</p>)}</div>
                  )}
                </div>
              )}
            </Card>
          ))}
        </div>
      )}

      <CharacterChatDialog
        open={!!chatChar}
        onOpenChange={v => !v && setChatChar(null)}
        character={chatChar}
        bookTitle={books.find(b => b.id === chatChar?.book_id)?.title}
      />

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="max-w-lg max-h-[85vh]">
          <DialogHeader><DialogTitle>{editing ? 'Editar personagem' : 'Novo personagem'}</DialogTitle></DialogHeader>
          <ScrollArea className="max-h-[65vh] pr-4">
            <form onSubmit={e => { e.preventDefault(); saveMutation.mutate(form); }} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1"><Label className="text-xs">Nome *</Label><Input value={form.name} onChange={e => update('name', e.target.value)} required /></div>
                <div className="space-y-1"><Label className="text-xs">Apelido</Label><Input value={form.nicknames} onChange={e => update('nicknames', e.target.value)} /></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1"><Label className="text-xs">Idade</Label><Input value={form.age} onChange={e => update('age', e.target.value)} /></div>
                <div className="space-y-1"><Label className="text-xs">Papel</Label>
                  <Select value={form.role} onValueChange={v => update('role', v)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>{roles.map(r => <SelectItem key={r} value={r}>{r}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-1"><Label className="text-xs">Resumo (1 linha)</Label><Input value={form.summary} onChange={e => update('summary', e.target.value)} /></div>
              <div className="space-y-1"><Label className="text-xs">Descrição física</Label><Textarea className="min-h-[60px]" value={form.physical_description} onChange={e => update('physical_description', e.target.value)} /></div>
              <div className="space-y-1"><Label className="text-xs">Personalidade</Label><Textarea className="min-h-[60px]" value={form.personality} onChange={e => update('personality', e.target.value)} /></div>
              <div className="space-y-1"><Label className="text-xs">Motivação</Label><Input value={form.motivation} onChange={e => update('motivation', e.target.value)} /></div>
              <div className="space-y-1"><Label className="text-xs">Maior medo</Label><Input value={form.fear} onChange={e => update('fear', e.target.value)} /></div>
              <div className="space-y-1"><Label className="text-xs">Segredo</Label><Input value={form.secret} onChange={e => update('secret', e.target.value)} /></div>
              <div className="space-y-1"><Label className="text-xs">Arco de desenvolvimento</Label><Textarea className="min-h-[60px]" value={form.arc} onChange={e => update('arc', e.target.value)} /></div>
              <div className="space-y-1"><Label className="text-xs">Relacionamentos</Label><Textarea className="min-h-[60px]" value={form.relationships} onChange={e => update('relationships', e.target.value)} /></div>
              <div className="space-y-1"><Label className="text-xs">Notas</Label><Textarea className="min-h-[60px]" value={form.notes} onChange={e => update('notes', e.target.value)} /></div>
              <Button type="submit" className="w-full bg-primary hover:bg-primary/90" disabled={saveMutation.isPending}>
                {saveMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                {editing ? 'Salvar alterações' : 'Criar personagem'}
              </Button>
            </form>
          </ScrollArea>
        </DialogContent>
      </Dialog>
    </div>
  );
}