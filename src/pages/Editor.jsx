import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import ReactQuill from 'react-quill';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Maximize2, Minimize2, Download, Sparkles, Heart, ImageIcon, BookHeart } from 'lucide-react';
import ChapterPanel from '../components/editor/ChapterPanel';
import AIPanel from '../components/editor/AIPanel';
import SentimentPanel from '../components/editor/SentimentPanel';
import SceneVision from '../components/editor/SceneVision';
import DiaryPanel from '../components/editor/DiaryPanel';
import ExportEpub from '../components/editor/ExportEpub';
import { toast } from 'sonner';

const quillModules = {
  toolbar: [
    [{ header: [1, 2, 3, false] }],
    ['bold', 'italic', 'underline', 'strike'],
    ['blockquote'],
    [{ list: 'ordered' }, { list: 'bullet' }],
    ['clean'],
  ],
};

export default function Editor() {
  const { bookId } = useParams();
  const queryClient = useQueryClient();
  const [activeChapter, setActiveChapter] = useState(null);
  const [content, setContent] = useState('');
  const [saveStatus, setSaveStatus] = useState('saved');
  const [showAI, setShowAI] = useState(true);
  const [activePanel, setActivePanel] = useState('ai'); // 'ai' | 'sentiment' | 'scenes'
  const [focusMode, setFocusMode] = useState(false);
  const [showExport, setShowExport] = useState(false);
  const saveTimerRef = useRef(null);

  const { data: book } = useQuery({
    queryKey: ['book', bookId],
    queryFn: async () => {
      const books = await base44.entities.Book.filter({ id: bookId });
      return books[0];
    },
    enabled: !!bookId,
  });

  const { data: chapters = [] } = useQuery({
    queryKey: ['chapters', bookId],
    queryFn: () => base44.entities.Chapter.filter({ book_id: bookId }, 'order'),
    enabled: !!bookId,
  });

  const addChapterMutation = useMutation({
    mutationFn: () => base44.entities.Chapter.create({
      book_id: bookId,
      title: `Capítulo ${chapters.length + 1}`,
      content: '',
      order: chapters.length,
      status: 'Rascunho',
      word_count: 0,
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['chapters', bookId] });
      toast.success('Capítulo adicionado!');
    },
  });

  const saveChapterMutation = useMutation({
    mutationFn: async ({ id, data }) => {
      await base44.entities.Chapter.update(id, data);
      // Update book total words
      const allChapters = await base44.entities.Chapter.filter({ book_id: bookId });
      const totalWords = allChapters.reduce((sum, c) => sum + (c.word_count || 0), 0);
      await base44.entities.Book.update(bookId, { total_words: totalWords });
    },
    onSuccess: () => {
      setSaveStatus('saved');
      queryClient.invalidateQueries({ queryKey: ['chapters', bookId] });
      queryClient.invalidateQueries({ queryKey: ['book', bookId] });
    },
  });

  // Auto-select first chapter
  useEffect(() => {
    if (chapters.length > 0 && !activeChapter) {
      setActiveChapter(chapters[0]);
      setContent(chapters[0].content || '');
    }
  }, [chapters, activeChapter]);

  // Word count helper
  const getWordCount = useCallback((html) => {
    const text = html?.replace(/<[^>]*>/g, '').trim() || '';
    return text ? text.split(/\s+/).length : 0;
  }, []);

  // Auto-save
  useEffect(() => {
    if (!activeChapter) return;
    
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    
    saveTimerRef.current = setTimeout(() => {
      if (content !== activeChapter.content) {
        setSaveStatus('saving');
        const wordCount = getWordCount(content);
        saveChapterMutation.mutate({
          id: activeChapter.id,
          data: { content, word_count: wordCount },
        });
      }
    }, 3000);

    return () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    };
  }, [content]);

  const handleContentChange = (value) => {
    setContent(value);
    setSaveStatus('unsaved');
  };

  const handleSelectChapter = (chapter) => {
    // Save current before switching
    if (activeChapter && content !== activeChapter.content) {
      const wordCount = getWordCount(content);
      saveChapterMutation.mutate({
        id: activeChapter.id,
        data: { content, word_count: wordCount },
      });
    }
    setActiveChapter(chapter);
    setContent(chapter.content || '');
  };

  const handleInsertFromAI = (text) => {
    const newContent = content + `<p>${text}</p>`;
    setContent(newContent);
    toast.success('Texto inserido!');
  };

  const wordCount = getWordCount(content);

  if (focusMode) {
    return (
      <div className="fixed inset-0 z-50 bg-background flex flex-col">
        <div className="flex items-center justify-between p-4 border-b border-border">
          <span className="text-sm text-muted-foreground">{activeChapter?.title}</span>
          <div className="flex items-center gap-4">
            <span className="text-sm text-muted-foreground">{wordCount.toLocaleString()} palavras</span>
            <Button variant="ghost" size="sm" onClick={() => setFocusMode(false)} className="gap-1.5">
              <Minimize2 className="w-4 h-4" /> Sair do foco
            </Button>
          </div>
        </div>
        <div className="flex-1 max-w-3xl mx-auto w-full">
          <ReactQuill theme="snow" value={content} onChange={handleContentChange} modules={quillModules} className="h-full" />
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col">
      {/* Top bar */}
      <div className="h-14 border-b border-border flex items-center justify-between px-4 bg-card flex-shrink-0">
        <div className="flex items-center gap-3">
          <Link to="/books">
            <Button variant="ghost" size="icon" className="h-8 w-8">
              <ArrowLeft className="w-4 h-4" />
            </Button>
          </Link>
          <span className="font-semibold text-sm">{book?.title || 'Carregando...'}</span>
        </div>
        <div className="flex items-center gap-3">
          <Badge variant="outline" className="text-xs">
            {saveStatus === 'saved' ? '✓ Salvo' : saveStatus === 'saving' ? '↻ Salvando...' : '● Não salvo'}
          </Badge>
          <span className="text-xs text-muted-foreground">{wordCount.toLocaleString()} palavras</span>
          <Button variant="ghost" size="sm" onClick={() => setShowExport(true)} className="gap-1.5 text-xs">
            <Download className="w-3.5 h-3.5" /> Exportar
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setFocusMode(true)} className="gap-1.5 text-xs">
            <Maximize2 className="w-3.5 h-3.5" /> Modo Foco
          </Button>
        </div>
      </div>

      {/* Editor layout */}
      <div className="flex flex-1 overflow-hidden">
        <ChapterPanel
          bookTitle={book?.title || ''}
          chapters={chapters}
          activeChapterId={activeChapter?.id}
          onSelect={handleSelectChapter}
          onAdd={() => addChapterMutation.mutate()}
          isAdding={addChapterMutation.isPending}
        />

        {/* Main editor */}
        <div className="flex-1 overflow-y-auto bg-card">
          {activeChapter ? (
            <ReactQuill
              theme="snow"
              value={content}
              onChange={handleContentChange}
              modules={quillModules}
              placeholder="Comece a escrever sua história..."
            />
          ) : (
            <div className="flex items-center justify-center h-full text-muted-foreground">
              <p>Selecione ou crie um capítulo para começar.</p>
            </div>
          )}
        </div>

        {showAI && (
          <div className="w-72 border-l border-border bg-card flex flex-col h-full flex-shrink-0">
            {/* Panel tab switcher */}
            <div className="flex border-b border-border">
              {[
                { key: 'ai',        icon: Sparkles,   label: 'IA' },
                { key: 'sentiment', icon: Heart,       label: 'Emoção' },
                { key: 'scenes',    icon: ImageIcon,   label: 'Cenas' },
                { key: 'diary',     icon: BookHeart,   label: 'Diário' },
              ].map(({ key, icon: Icon, label }) => (
                <button
                  key={key}
                  onClick={() => setActivePanel(key)}
                  className={`flex-1 flex flex-col items-center gap-0.5 py-2 text-[10px] font-medium transition-colors border-b-2
                    ${activePanel === key
                      ? 'border-primary text-primary'
                      : 'border-transparent text-muted-foreground hover:text-foreground'}`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {label}
                </button>
              ))}
            </div>

            {/* Panel content */}
            <div className="flex-1 overflow-hidden">
              {activePanel === 'ai' && (
                <AIPanel chapterContent={content} onInsert={handleInsertFromAI} embedded />
              )}
              {activePanel === 'sentiment' && (
                <SentimentPanel chapterContent={content} chapterTitle={activeChapter?.title} />
              )}
              {activePanel === 'scenes' && (
                <SceneVision chapterContent={content} chapterTitle={activeChapter?.title} />
              )}
              {activePanel === 'diary' && (
                <DiaryPanel bookId={bookId} todayWords={wordCount} />
              )}
            </div>
          </div>
        )}
      </div>

      <ExportEpub
        book={book}
        chapters={chapters}
        open={showExport}
        onOpenChange={setShowExport}
      />
    </div>
  );
}