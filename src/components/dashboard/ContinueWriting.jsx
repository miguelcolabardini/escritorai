import React from 'react';
import { Link } from 'react-router-dom';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { ArrowRight, BookOpen } from 'lucide-react';

export default function ContinueWriting({ book }) {
  if (!book) return null;
  
  const progress = book.word_goal > 0 ? Math.min(Math.round((book.total_words / book.word_goal) * 100), 100) : 0;

  return (
    <Card className="p-6 bg-gradient-to-br from-primary/5 via-card to-secondary/5 border-primary/10">
      <div className="flex items-center gap-2 mb-3">
        <BookOpen className="w-5 h-5 text-primary" />
        <h3 className="font-semibold text-foreground">Continuar escrevendo</h3>
      </div>
      <div className="flex flex-col sm:flex-row sm:items-center gap-4">
        <div className="flex-1 min-w-0">
          <h4 className="text-lg font-bold truncate">{book.title}</h4>
          <p className="text-sm text-muted-foreground mt-1">
            {book.genre} · {(book.total_words || 0).toLocaleString()} palavras
          </p>
          <div className="mt-3 space-y-1.5">
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Progresso</span>
              <span>{progress}%</span>
            </div>
            <Progress value={progress} className="h-2" />
          </div>
        </div>
        <Link to={`/editor/${book.id}`}>
          <Button className="gap-2 bg-primary hover:bg-primary/90">
            Continuar <ArrowRight className="w-4 h-4" />
          </Button>
        </Link>
      </div>
    </Card>
  );
}