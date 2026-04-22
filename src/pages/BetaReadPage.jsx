import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Lock, MessageSquare, CheckCircle, BookOpen, X, PenTool } from 'lucide-react';

export default function BetaReadPage() {
  const { token } = useParams();
  const [session, setSession] = useState(null);
  const [book, setBook] = useState(null);
  const [chapters, setChapters] = useState([]);
  const [activeChapter, setActiveChapter] = useState(null);
  const [password, setPassword] = useState('');
  const [unlocked, setUnlocked] = useState(false);
  const [wrongPw, setWrongPw] = useState(false);
  const [loading, setLoading] = useState(true);
  const [commentPanel, setCommentPanel] = useState(null); // { paraIndex, paraText }
  const [comments, setComments] = useState([]);
  const [commentForm, setCommentForm] = useState({ reader_name: '', comment: '', type: 'geral' });
  const [submitted, setSubmitted] = useState(false);
  const [readerName, setReaderName] = useState(() => localStorage.getItem('beta-reader-name') || '');

  useEffect(() => {
    loadSession();
  }, [token]);

  const loadSession = async () => {
    setLoading(true);
    const sessions = await base44.entities.BetaSession.filter({ public_token: token });
    if (!sessions || sessions.length === 0) { setLoading(false); return; }
    const s = sessions[0];
    setSession(s);
    if (!s.password_hash) {
      await unlock(s);
    }
    setLoading(false);
  };

  const unlock = async (s) => {
    const sess = s || session;
    const books = await base44.entities.Book.filter({ id: sess.book_id });
    setBook(books[0]);
    // Load shared chapters
    const allChapters = await base44.entities.Chapter.filter({ book_id: sess.book_id });
    const shared = sess.chapter_ids?.length > 0
      ? allChapters.filter(c => sess.chapter_ids.includes(c.id))
      : allChapters;
    setChapters(shared);
    setActiveChapter(shared[0] || null);
    // Load comments
    const coms = await base44.entities.BetaComment.filter({ session_id: sess.id });
    setComments(coms);
    // Increment views
    await base44.entities.BetaSession.update(sess.id, { views: (sess.views || 0) + 1 });
    setUnlocked(true);
  };

  const handlePasswordSubmit = (e) => {
    e.preventDefault();
    if (password === session.password_hash) {
      unlock(session);
    } else {
      setWrongPw(true);
    }
  };

  const getParagraphs = (html) => {
    const div = document.createElement('div');
    div.innerHTML = html || '';
    return Array.from(div.querySelectorAll('p, h1, h2, h3, li, blockquote'))
      .filter(el => el.textContent.trim().length > 0);
  };

  const submitComment = async (e) => {
    e.preventDefault();
    if (!commentForm.comment.trim() || !commentForm.reader_name.trim()) return;
    localStorage.setItem('beta-reader-name', commentForm.reader_name);
    await base44.entities.BetaComment.create({
      session_id: session.id,
      book_id: session.book_id,
      chapter_id: activeChapter.id,
      paragraph_index: commentPanel?.paraIndex ?? -1,
      paragraph_text: commentPanel?.paraText ?? '',
      reader_name: commentForm.reader_name,
      comment: commentForm.comment,
      type: commentForm.type,
    });
    const updated = await base44.entities.BetaComment.filter({ session_id: session.id });
    setComments(updated);
    setCommentPanel(null);
    setCommentForm(f => ({ ...f, comment: '', type: 'geral' }));
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 3000);
  };

  const chapterComments = comments.filter(c => c.chapter_id === activeChapter?.id);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="w-8 h-8 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  if (!session) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-6">
        <div className="text-center">
          <BookOpen className="w-16 h-16 mx-auto text-muted-foreground/30 mb-4" />
          <h2 className="text-xl font-bold font-playfair mb-2">Sessão não encontrada</h2>
          <p className="text-muted-foreground">Este link de leitura não existe ou expirou.</p>
        </div>
      </div>
    );
  }

  if (!session.is_active) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-6">
        <div className="text-center">
          <Lock className="w-16 h-16 mx-auto text-muted-foreground/30 mb-4" />
          <h2 className="text-xl font-bold font-playfair mb-2">Sessão encerrada</h2>
          <p className="text-muted-foreground">Esta sessão de leitura foi encerrada pelo autor.</p>
        </div>
      </div>
    );
  }

  if (!unlocked) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-6">
        <div className="w-full max-w-sm">
          <div className="text-center mb-8">
            <div className="w-14 h-14 bg-primary/10 rounded-xl flex items-center justify-center mx-auto mb-4">
              <PenTool className="w-7 h-7 text-primary" />
            </div>
            <h2 className="text-2xl font-bold font-playfair">{session.title}</h2>
            {session.description && <p className="text-muted-foreground mt-2 text-sm">{session.description}</p>}
          </div>
          <form onSubmit={handlePasswordSubmit} className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium flex items-center gap-2"><Lock className="w-4 h-4" /> Senha de acesso</label>
              <Input
                type="password"
                placeholder="Digite a senha fornecida pelo autor"
                value={password}
                onChange={e => { setPassword(e.target.value); setWrongPw(false); }}
                className={wrongPw ? 'border-destructive' : ''}
              />
              {wrongPw && <p className="text-xs text-destructive">Senha incorreta. Tente novamente.</p>}
            </div>
            <Button type="submit" className="w-full bg-primary hover:bg-primary/90">Acessar leitura</Button>
          </form>
        </div>
      </div>
    );
  }

  const paragraphs = getParagraphs(activeChapter?.content || '');

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-card/90 backdrop-blur border-b border-border">
        <div className="max-w-4xl mx-auto px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <PenTool className="w-5 h-5 text-primary" />
            <span className="font-semibold font-playfair">{book?.title}</span>
          </div>
          <div className="flex items-center gap-3">
            {submitted && (
              <div className="flex items-center gap-1.5 text-sm text-emerald-600">
                <CheckCircle className="w-4 h-4" /> Comentário enviado!
              </div>
            )}
            <Badge variant="outline" className="text-xs gap-1">
              <MessageSquare className="w-3 h-3" /> {chapterComments.length} comentários
            </Badge>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-6 py-8 flex gap-8">
        {/* Chapter list sidebar */}
        {chapters.length > 1 && (
          <div className="w-48 flex-shrink-0 hidden lg:block">
            <div className="sticky top-20 space-y-1">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-3">Capítulos</p>
              {chapters.map(c => (
                <button
                  key={c.id}
                  onClick={() => setActiveChapter(c)}
                  className={`w-full text-left text-sm px-3 py-2 rounded-lg transition-colors ${
                    activeChapter?.id === c.id ? 'bg-primary/10 text-primary font-medium' : 'text-muted-foreground hover:bg-muted'
                  }`}
                >
                  {c.title}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Reading content */}
        <div className="flex-1 min-w-0">
          {activeChapter && (
            <>
              <h2 className="text-2xl font-bold font-playfair mb-8">{activeChapter.title}</h2>
              <div className="space-y-4 prose prose-slate dark:prose-invert max-w-none">
                {paragraphs.map((el, i) => {
                  const paraComments = chapterComments.filter(c => c.paragraph_index === i);
                  return (
                    <div key={i} className="group relative">
                      <div
                        dangerouslySetInnerHTML={{ __html: el.outerHTML }}
                        className="leading-relaxed text-foreground"
                      />
                      <div className="flex items-center gap-2 mt-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        {session.allow_comments && (
                          <button
                            onClick={() => setCommentPanel({ paraIndex: i, paraText: el.textContent.slice(0, 150) })}
                            className="flex items-center gap-1 text-xs text-muted-foreground hover:text-primary transition-colors"
                          >
                            <MessageSquare className="w-3 h-3" /> Comentar
                          </button>
                        )}
                        {paraComments.length > 0 && (
                          <span className="text-xs text-secondary">{paraComments.length} comentário{paraComments.length > 1 ? 's' : ''}</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* General comment button */}
              {session.allow_comments && (
                <div className="mt-12 pt-6 border-t border-border">
                  <Button
                    variant="outline"
                    className="gap-2"
                    onClick={() => setCommentPanel({ paraIndex: -1, paraText: '' })}
                  >
                    <MessageSquare className="w-4 h-4" /> Deixar comentário geral sobre este capítulo
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Comment panel overlay */}
      {commentPanel && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-black/50" onClick={e => { if (e.target === e.currentTarget) setCommentPanel(null); }}>
          <div className="bg-card rounded-xl shadow-2xl w-full max-w-md p-6 border border-border">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold font-playfair">Deixar comentário</h3>
              <button onClick={() => setCommentPanel(null)} className="text-muted-foreground hover:text-foreground">
                <X className="w-5 h-5" />
              </button>
            </div>
            {commentPanel.paraText && (
              <blockquote className="text-xs text-muted-foreground border-l-2 border-secondary pl-3 mb-4 italic line-clamp-3">
                "{commentPanel.paraText}..."
              </blockquote>
            )}
            <form onSubmit={submitComment} className="space-y-3">
              <Input
                placeholder="Seu nome"
                value={commentForm.reader_name || readerName}
                onChange={e => setCommentForm(f => ({ ...f, reader_name: e.target.value }))}
                required
              />
              <Select value={commentForm.type} onValueChange={v => setCommentForm(f => ({ ...f, type: v }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {['geral', 'sugestão', 'erro', 'elogio', 'confusão'].map(t => (
                    <SelectItem key={t} value={t} className="capitalize">{t}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Textarea
                placeholder="Escreva seu comentário..."
                value={commentForm.comment}
                onChange={e => setCommentForm(f => ({ ...f, comment: e.target.value }))}
                required
                className="min-h-[100px]"
              />
              <Button type="submit" className="w-full bg-primary hover:bg-primary/90">Enviar comentário</Button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}