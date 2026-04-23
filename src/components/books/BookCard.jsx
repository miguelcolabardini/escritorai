import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Pencil, Trash2, Sparkles } from 'lucide-react';
import MarketingMaterialsDialog from './MarketingMaterialsDialog';

const statusColors = {
  'Rascunho': 'bg-muted text-muted-foreground',
  'Em escrita': 'bg-primary/10 text-primary',
  'Revisão': 'bg-accent/10 text-accent',
  'Concluído': 'bg-emerald-100 text-emerald-700',
};

export default function BookCard({ book, onDelete }) {
  const [showMarketing, setShowMarketing] = useState(false);
  const progress = book.word_goal > 0 ? Math.min(Math.round((book.total_words / book.word_goal) * 100), 100) : 0;

  return (
    <Card className="overflow-hidden hover:shadow-lg transition-all duration-300 group">
      {/* Cover */}
      <div className="h-36 bg-gradient-to-br from-primary/20 via-secondary/10 to-primary/5 flex items-center justify-center relative">
        {book.cover_url ? (
          <img src={book.cover_url} alt={book.title} className="w-full h-full object-cover" />
        ) : (
          <span className="text-5xl font-bold text-primary/30">{book.title?.[0]?.toUpperCase()}</span>
        )}
        <Badge className={`absolute top-3 right-3 ${statusColors[book.status] || statusColors['Rascunho']}`}>
          {book.status}
        </Badge>
      </div>

      {/* Content */}
      <div className="p-4 space-y-3">
        <div>
          <h3 className="font-semibold text-foreground truncate">{book.title}</h3>
          <p className="text-xs text-muted-foreground">{book.genre}</p>
        </div>

        <div className="space-y-1.5">
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>{(book.total_words || 0).toLocaleString()} palavras</span>
            <span>{progress}%</span>
          </div>
          <Progress value={progress} className="h-1.5" />
        </div>

        <div className="flex gap-2 pt-1">
          <Link to={`/editor/${book.id}`} className="flex-1">
            <Button size="sm" className="w-full gap-1.5 bg-primary hover:bg-primary/90" variant="default">
              <Pencil className="w-3.5 h-3.5" /> Editar
            </Button>
          </Link>
          <Button size="sm" variant="outline" title="Materiais de divulgação" onClick={() => setShowMarketing(true)}>
            <Sparkles className="w-3.5 h-3.5 text-secondary" />
          </Button>
          <Button size="sm" variant="ghost" className="text-destructive hover:text-destructive" onClick={() => onDelete(book.id)}>
            <Trash2 className="w-3.5 h-3.5" />
          </Button>
        </div>
      </div>
      <MarketingMaterialsDialog
        open={showMarketing}
        onOpenChange={setShowMarketing}
        book={book}
      />
    </Card>
  );
}