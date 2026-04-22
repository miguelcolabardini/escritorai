import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Download, Loader2, BookOpen, FileText } from 'lucide-react';
import { toast } from 'sonner';

// Minimal EPUB 3 builder without external libs
function buildEpub(book, chapters, authorName) {
  // We'll generate the EPUB structure as a Blob
  // Since we can't use jszip here, we'll generate a self-contained HTML file
  // that's formatted for e-readers (EPUB-like export as HTML)
  
  const title = book.title || 'Sem título';
  const author = authorName || 'Autor desconhecido';
  const genre = book.genre || '';

  const chaptersHtml = chapters.map((ch, i) => `
    <div class="chapter" id="chapter-${i + 1}">
      <h2 class="chapter-title">${ch.title}</h2>
      <div class="chapter-content">${ch.content || '<p>Capítulo vazio</p>'}</div>
    </div>
  `).join('\n    <hr class="chapter-break" />\n');

  const toc = chapters.map((ch, i) => `<li><a href="#chapter-${i + 1}">${ch.title}</a></li>`).join('\n      ');

  const html = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${title}</title>
  <style>
    :root {
      --text: #1a1a1a;
      --bg: #fafaf8;
      --accent: #1B4F8A;
      --gold: #C9A84C;
      --border: #e0ddd8;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: 'Georgia', 'Times New Roman', serif;
      font-size: 18px;
      line-height: 1.85;
      color: var(--text);
      background: var(--bg);
      max-width: 680px;
      margin: 0 auto;
      padding: 3rem 2rem;
    }
    .cover {
      text-align: center;
      padding: 8rem 2rem;
      border-bottom: 2px solid var(--gold);
      margin-bottom: 4rem;
    }
    .cover h1 {
      font-size: 3rem;
      font-weight: 700;
      color: var(--accent);
      line-height: 1.2;
      margin-bottom: 1rem;
    }
    .cover .author { font-size: 1.3rem; color: #555; margin-top: 0.5rem; }
    .cover .genre {
      display: inline-block;
      margin-top: 1.5rem;
      padding: 0.3rem 1rem;
      border: 1px solid var(--gold);
      color: var(--gold);
      border-radius: 2rem;
      font-size: 0.85rem;
      letter-spacing: 0.1em;
      text-transform: uppercase;
    }
    .toc {
      page-break-after: always;
      margin-bottom: 4rem;
      padding-bottom: 4rem;
      border-bottom: 1px solid var(--border);
    }
    .toc h2 { font-size: 1.5rem; margin-bottom: 1.5rem; color: var(--accent); }
    .toc ol { padding-left: 1.5rem; }
    .toc li { margin: 0.6rem 0; }
    .toc a { color: var(--accent); text-decoration: none; }
    .toc a:hover { text-decoration: underline; }
    .chapter { margin-bottom: 4rem; }
    .chapter-title {
      font-size: 2rem;
      font-weight: 700;
      color: var(--accent);
      margin-bottom: 2.5rem;
      padding-bottom: 1rem;
      border-bottom: 1px solid var(--gold);
    }
    .chapter-content p { margin-bottom: 1.2em; text-align: justify; }
    .chapter-content h1, .chapter-content h2, .chapter-content h3 {
      font-size: 1.3rem; font-weight: 600; margin: 2rem 0 1rem; color: var(--accent);
    }
    .chapter-content blockquote {
      border-left: 3px solid var(--gold);
      padding-left: 1.5rem;
      font-style: italic;
      color: #555;
      margin: 1.5rem 0;
    }
    .chapter-break {
      border: none; border-top: 1px solid var(--border);
      margin: 4rem 0;
    }
    @media print {
      body { max-width: 100%; padding: 2cm; }
      .chapter { page-break-before: always; }
    }
  </style>
</head>
<body>
  <div class="cover">
    <h1>${title}</h1>
    <p class="author">${author}</p>
    ${genre ? `<span class="genre">${genre}</span>` : ''}
  </div>

  <nav class="toc">
    <h2>Sumário</h2>
    <ol>${toc}</ol>
  </nav>

  ${chaptersHtml}

  <footer style="text-align:center; margin-top:6rem; padding-top:2rem; border-top:1px solid var(--border); color:#999; font-size:0.85rem;">
    <p>Gerado com EscritorAI • ${new Date().getFullYear()}</p>
  </footer>
</body>
</html>`;

  return html;
}

export default function ExportEpub({ book, chapters, open, onOpenChange }) {
  const [authorName, setAuthorName] = useState('');
  const [selectedChapters, setSelectedChapters] = useState(null); // null = all
  const [exportMode, setExportMode] = useState('all'); // 'all' | 'select'
  const [customChapters, setCustomChapters] = useState([]);
  const [isExporting, setIsExporting] = useState(false);

  const toggleChapter = (id) => {
    setCustomChapters(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  };

  const handleExport = async () => {
    setIsExporting(true);
    
    const chaptersToExport = exportMode === 'all'
      ? chapters
      : chapters.filter(c => customChapters.includes(c.id));

    if (chaptersToExport.length === 0) {
      toast.error('Selecione pelo menos um capítulo.');
      setIsExporting(false);
      return;
    }

    const html = buildEpub(book, chaptersToExport, authorName);
    
    // Download as HTML (formatted for e-readers / print-to-PDF for EPUB)
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${book.title || 'livro'}.html`;
    a.click();
    URL.revokeObjectURL(url);

    setIsExporting(false);
    onOpenChange(false);
    toast.success('Livro exportado! Abra o arquivo em um navegador para imprimir como PDF ou converter para EPUB.');
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="font-playfair flex items-center gap-2">
            <Download className="w-5 h-5 text-primary" /> Exportar livro
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-5 mt-2">
          <div className="p-3 bg-primary/5 border border-primary/15 rounded-lg text-sm text-muted-foreground">
            <p className="font-medium text-foreground mb-1">📖 Formato HTML para e-readers</p>
            <p className="text-xs">Exporta um arquivo HTML formatado profissionalmente. Para converter em EPUB, use o Calibre (gratuito) ou imprima como PDF.</p>
          </div>

          <div className="space-y-2">
            <Label>Nome do autor</Label>
            <Input
              placeholder="Como aparecerá no livro"
              value={authorName}
              onChange={e => setAuthorName(e.target.value)}
            />
          </div>

          <div className="space-y-3">
            <Label>Capítulos</Label>
            <div className="flex gap-3">
              <button
                onClick={() => setExportMode('all')}
                className={`flex-1 flex items-center gap-2 p-3 rounded-lg border text-sm transition-colors ${exportMode === 'all' ? 'border-primary bg-primary/5 text-primary' : 'border-border text-muted-foreground hover:bg-muted'}`}
              >
                <BookOpen className="w-4 h-4" /> Livro completo
              </button>
              <button
                onClick={() => setExportMode('select')}
                className={`flex-1 flex items-center gap-2 p-3 rounded-lg border text-sm transition-colors ${exportMode === 'select' ? 'border-primary bg-primary/5 text-primary' : 'border-border text-muted-foreground hover:bg-muted'}`}
              >
                <FileText className="w-4 h-4" /> Selecionar
              </button>
            </div>

            {exportMode === 'select' && (
              <ScrollArea className="max-h-48 border border-border rounded-lg p-3">
                <div className="space-y-2">
                  {chapters.map(c => (
                    <div key={c.id} className="flex items-center gap-2">
                      <Checkbox
                        checked={customChapters.includes(c.id)}
                        onCheckedChange={() => toggleChapter(c.id)}
                      />
                      <span className="text-sm flex-1">{c.title}</span>
                      <span className="text-xs text-muted-foreground">{c.word_count || 0} palavras</span>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            )}
          </div>

          <div className="p-3 bg-muted/50 rounded-lg text-xs text-muted-foreground space-y-1">
            <p><strong>Total:</strong> {(exportMode === 'all' ? chapters : chapters.filter(c => customChapters.includes(c.id))).reduce((s, c) => s + (c.word_count || 0), 0).toLocaleString()} palavras</p>
            <p><strong>Capítulos:</strong> {exportMode === 'all' ? chapters.length : customChapters.length}</p>
          </div>

          <Button
            onClick={handleExport}
            className="w-full gap-2 bg-primary hover:bg-primary/90"
            disabled={isExporting}
          >
            {isExporting
              ? <><Loader2 className="w-4 h-4 animate-spin" /> Gerando...</>
              : <><Download className="w-4 h-4" /> Exportar</>
            }
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}