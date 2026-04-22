import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Eye, Plus, Link2, Copy, CheckCircle, Trash2, MessageSquare,
  Users, Lock, Calendar, ToggleLeft, ToggleRight, ExternalLink,
  BookOpen, CheckCheck, AlertCircle, Star, HelpCircle
} from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

const commentTypeConfig = {
  geral: { label: 'Geral', color: 'bg-muted text-muted-foreground', icon: MessageSquare },
  sugestão: { label: 'Sugestão', color: 'bg-primary/10 text-primary', icon: Star },
  erro: { label: 'Erro', color: 'bg-destructive/10 text-destructive', icon: AlertCircle },
  elogio: { label: 'Elogio', color: 'bg-emerald-100 text-emerald-700', icon: CheckCheck },
  confusão: { label: 'Confusão', color: 'bg-amber-100 text-amber-700', icon: HelpCircle },
};

export default function BetaReaders() {
  const queryClient = useQueryClient();
  const [showCreate, setShowCreate] = useState(false);
  const [selectedSession, setSelectedSession] = useState(null);
  const [copied, setCopied] = useState(false);
  const [form, setForm] = useState({
    book_id: '', title: '', description: '', password_hash: '',
    chapter_ids: [], expires_at: '', allow_comments: true,
  });

  const { data: books = [] } = useQuery({
    queryKey: ['books'],
    queryFn: () => base44.entities.Book.list(),
  });

  const { data: chapters = [] } = useQuery({
    queryKey: ['chapters-all'],
    queryFn: () => base44.entities.Chapter.list(),
  });

  const { data: sessions = [] } = useQuery({
    queryKey: ['beta-sessions'],
    queryFn: () => base44.entities.BetaSession.list('-created_date'),
  });

  const { data: comments = [] } = useQuery({
    queryKey: ['beta-comments'],
    queryFn: () => base44.entities.BetaComment.list('-created_date'),
  });

  const createMutation = useMutation({
    mutationFn: (data) => {
      const token = Math.random().toString(36).substring(2, 10) + Date.now().toString(36);
      return base44.entities.BetaSession.create({ ...data, public_token: token, views: 0, is_active: true });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['beta-sessions'] });
      setShowCreate(false);
      resetForm();
      toast.success('Sessão de leitura beta criada!');
    },
  });

  const toggleActiveMutation = useMutation({
    mutationFn: ({ id, is_active }) => base44.entities.BetaSession.update(id, { is_active }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['beta-sessions'] }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.BetaSession.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['beta-sessions'] });
      toast.success('Sessão removida');
    },
  });

  const resolveCommentMutation = useMutation({
    mutationFn: ({ id, is_resolved }) => base44.entities.BetaComment.update(id, { is_resolved }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['beta-comments'] }),
  });

  const resetForm = () => setForm({ book_id: '', title: '', description: '', password_hash: '', chapter_ids: [], expires_at: '', allow_comments: true });

  const bookChapters = chapters.filter(c => c.book_id === form.book_id);

  const toggleChapter = (id) => {
    setForm(f => ({
      ...f,
      chapter_ids: f.chapter_ids.includes(id) ? f.chapter_ids.filter(x => x !== id) : [...f.chapter_ids, id],
    }));
  };

  const getBetaLink = (session) => `${window.location.origin}/beta/${session.public_token}`;

  const copyLink = (session) => {
    navigator.clipboard.writeText(getBetaLink(session));
    setCopied(session.id);
    setTimeout(() => setCopied(null), 2000);
    toast.success('Link copiado!');
  };

  const sessionComments = selectedSession
    ? comments.filter(c => c.session_id === selectedSession.id)
    : [];

  const unresolved = comments.filter(c => !c.is_resolved).length;

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold font-playfair">Leitura Beta</h1>
          <p className="text-muted-foreground text-sm mt-1">Compartilhe trechos e colete feedback de leitores.</p>
        </div>
        <Button onClick={() => setShowCreate(true)} className="gap-2 bg-primary hover:bg-primary/90">
          <Plus className="w-4 h-4" /> Nova sessão
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Sessões ativas', value: sessions.filter(s => s.is_active).length, icon: Eye, color: 'text-primary' },
          { label: 'Total de leitores', value: sessions.reduce((s, x) => s + (x.views || 0), 0), icon: Users, color: 'text-secondary' },
          { label: 'Comentários', value: comments.length, icon: MessageSquare, color: 'text-accent' },
          { label: 'Pendentes', value: unresolved, icon: AlertCircle, color: 'text-destructive' },
        ].map((stat, i) => (
          <Card key={i} className="p-4">
            <div className="flex items-center gap-2 mb-1">
              <stat.icon className={`w-4 h-4 ${stat.color}`} />
              <span className="text-xs text-muted-foreground">{stat.label}</span>
            </div>
            <p className="text-2xl font-bold">{stat.value}</p>
          </Card>
        ))}
      </div>

      <Tabs defaultValue="sessions">
        <TabsList className="mb-6">
          <TabsTrigger value="sessions" className="gap-1.5"><Eye className="w-4 h-4" /> Sessões</TabsTrigger>
          <TabsTrigger value="comments" className="gap-1.5">
            <MessageSquare className="w-4 h-4" /> Comentários
            {unresolved > 0 && <Badge className="ml-1 h-5 px-1.5 text-xs bg-destructive text-destructive-foreground">{unresolved}</Badge>}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="sessions">
          {sessions.length === 0 ? (
            <Card className="p-12 text-center">
              <Eye className="w-16 h-16 mx-auto text-muted-foreground/25 mb-4" />
              <h3 className="font-semibold text-lg mb-2 font-playfair">Nenhuma sessão ainda</h3>
              <p className="text-muted-foreground text-sm mb-6">Crie uma sessão para compartilhar seu livro com leitores beta.</p>
              <Button onClick={() => setShowCreate(true)} className="gap-2 bg-primary hover:bg-primary/90">
                <Plus className="w-4 h-4" /> Criar primeira sessão
              </Button>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {sessions.map(session => {
                const book = books.find(b => b.id === session.book_id);
                const sessionCommentCount = comments.filter(c => c.session_id === session.id).length;
                return (
                  <Card key={session.id} className="p-5 flex flex-col gap-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-semibold leading-tight">{session.title}</h3>
                        <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                          <BookOpen className="w-3 h-3" /> {book?.title || 'Livro'}
                        </p>
                      </div>
                      <Badge className={session.is_active ? 'bg-emerald-100 text-emerald-700' : 'bg-muted text-muted-foreground'}>
                        {session.is_active ? 'Ativo' : 'Inativo'}
                      </Badge>
                    </div>

                    {session.description && (
                      <p className="text-xs text-muted-foreground line-clamp-2">{session.description}</p>
                    )}

                    <div className="flex items-center gap-4 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1"><Eye className="w-3 h-3" /> {session.views || 0} views</span>
                      <span className="flex items-center gap-1"><MessageSquare className="w-3 h-3" /> {sessionCommentCount} comentários</span>
                      {session.password_hash && <span className="flex items-center gap-1"><Lock className="w-3 h-3" /> Senha</span>}
                    </div>

                    <div className="flex items-center gap-2 p-2.5 bg-muted/50 rounded-lg">
                      <Link2 className="w-3.5 h-3.5 text-muted-foreground flex-shrink-0" />
                      <code className="text-xs text-muted-foreground truncate flex-1">/beta/{session.public_token}</code>
                      <button onClick={() => copyLink(session)} className="flex-shrink-0">
                        {copied === session.id
                          ? <CheckCircle className="w-4 h-4 text-emerald-500" />
                          : <Copy className="w-4 h-4 text-muted-foreground hover:text-foreground" />
                        }
                      </button>
                    </div>

                    <div className="flex gap-2 flex-wrap">
                      <Button size="sm" variant="outline" className="gap-1 text-xs flex-1" onClick={() => { setSelectedSession(session); }}>
                        <MessageSquare className="w-3 h-3" /> Ver feedback
                      </Button>
                      <Button size="sm" variant="ghost" className="gap-1 text-xs" onClick={() => toggleActiveMutation.mutate({ id: session.id, is_active: !session.is_active })}>
                        {session.is_active ? <ToggleRight className="w-4 h-4 text-emerald-500" /> : <ToggleLeft className="w-4 h-4 text-muted-foreground" />}
                      </Button>
                      <a href={getBetaLink(session)} target="_blank" rel="noopener noreferrer">
                        <Button size="sm" variant="ghost" className="text-xs"><ExternalLink className="w-3.5 h-3.5" /></Button>
                      </a>
                      <Button size="sm" variant="ghost" className="text-destructive" onClick={() => deleteMutation.mutate(session.id)}>
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </TabsContent>

        <TabsContent value="comments">
          {comments.length === 0 ? (
            <Card className="p-12 text-center">
              <MessageSquare className="w-16 h-16 mx-auto text-muted-foreground/25 mb-4" />
              <p className="text-muted-foreground">Nenhum comentário ainda. Compartilhe seu livro para receber feedback!</p>
            </Card>
          ) : (
            <div className="space-y-3">
              {comments.map(comment => {
                const config = commentTypeConfig[comment.type] || commentTypeConfig.geral;
                const TypeIcon = config.icon;
                return (
                  <Card key={comment.id} className={`p-4 transition-opacity ${comment.is_resolved ? 'opacity-50' : ''}`}>
                    <div className="flex items-start gap-3">
                      <div className={`p-1.5 rounded-lg flex-shrink-0 ${config.color}`}>
                        <TypeIcon className="w-4 h-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                          <span className="font-medium text-sm">{comment.reader_name}</span>
                          <Badge variant="outline" className="text-xs">{config.label}</Badge>
                          {comment.is_resolved && <Badge className="text-xs bg-emerald-100 text-emerald-700">Resolvido</Badge>}
                        </div>
                        {comment.paragraph_text && (
                          <blockquote className="text-xs text-muted-foreground border-l-2 border-secondary pl-2 mb-2 italic line-clamp-2">
                            "{comment.paragraph_text}"
                          </blockquote>
                        )}
                        <p className="text-sm">{comment.comment}</p>
                      </div>
                      <Button
                        size="sm"
                        variant={comment.is_resolved ? 'outline' : 'ghost'}
                        className="flex-shrink-0 text-xs gap-1"
                        onClick={() => resolveCommentMutation.mutate({ id: comment.id, is_resolved: !comment.is_resolved })}
                      >
                        <CheckCheck className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Create Session Dialog */}
      <Dialog open={showCreate} onOpenChange={setShowCreate}>
        <DialogContent className="max-w-lg max-h-[85vh]">
          <DialogHeader>
            <DialogTitle className="font-playfair">Nova sessão de leitura beta</DialogTitle>
          </DialogHeader>
          <ScrollArea className="max-h-[65vh] pr-4">
            <form onSubmit={e => { e.preventDefault(); createMutation.mutate(form); }} className="space-y-4">
              <div className="space-y-2">
                <Label>Livro *</Label>
                <Select value={form.book_id} onValueChange={v => setForm(f => ({ ...f, book_id: v, chapter_ids: [] }))}>
                  <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
                  <SelectContent>{books.map(b => <SelectItem key={b.id} value={b.id}>{b.title}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Título da sessão *</Label>
                <Input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} placeholder="Ex: Revisão Capítulos 1-3" required />
              </div>
              <div className="space-y-2">
                <Label>Descrição para os leitores</Label>
                <Textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="O que você gostaria que os leitores observassem?" />
              </div>
              <div className="space-y-2">
                <Label>Senha de acesso</Label>
                <Input value={form.password_hash} onChange={e => setForm(f => ({ ...f, password_hash: e.target.value }))} placeholder="Deixe em branco para acesso livre" />
              </div>
              <div className="space-y-2">
                <Label>Expira em</Label>
                <Input type="date" value={form.expires_at} onChange={e => setForm(f => ({ ...f, expires_at: e.target.value }))} />
              </div>

              {form.book_id && bookChapters.length > 0 && (
                <div className="space-y-2">
                  <Label>Capítulos compartilhados</Label>
                  <div className="space-y-2 p-3 border border-border rounded-lg max-h-40 overflow-y-auto">
                    {bookChapters.map(c => (
                      <div key={c.id} className="flex items-center gap-2">
                        <Checkbox
                          checked={form.chapter_ids.includes(c.id)}
                          onCheckedChange={() => toggleChapter(c.id)}
                        />
                        <span className="text-sm">{c.title}</span>
                        <span className="text-xs text-muted-foreground ml-auto">{c.word_count || 0} palavras</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                <Checkbox
                  checked={form.allow_comments}
                  onCheckedChange={v => setForm(f => ({ ...f, allow_comments: v }))}
                />
                <Label>Permitir comentários</Label>
              </div>

              <Button type="submit" className="w-full bg-primary hover:bg-primary/90" disabled={createMutation.isPending || !form.book_id || !form.title}>
                Criar sessão & gerar link
              </Button>
            </form>
          </ScrollArea>
        </DialogContent>
      </Dialog>
    </div>
  );
}