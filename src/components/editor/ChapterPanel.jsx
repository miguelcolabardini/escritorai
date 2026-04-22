import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Plus, Search, GripVertical, Circle, Loader2, Clock, CheckCircle, Pencil } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';

const statusIcons = {
  'Rascunho': { icon: Circle, color: 'text-muted-foreground' },
  'Em progresso': { icon: Clock, color: 'text-primary' },
  'Revisão': { icon: Pencil, color: 'text-accent' },
  'Concluído': { icon: CheckCircle, color: 'text-emerald-500' },
};

export default function ChapterPanel({ bookTitle, chapters, activeChapterId, onSelect, onAdd, isAdding }) {
  const [search, setSearch] = useState('');

  const filtered = chapters.filter(c => 
    c.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="w-56 border-r border-border bg-card flex flex-col h-full">
      <div className="p-4 border-b border-border">
        <h2 className="font-semibold text-sm truncate">{bookTitle}</h2>
      </div>

      <div className="p-3">
        <div className="relative">
          <Search className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-muted-foreground" />
          <Input 
            placeholder="Buscar capítulo..." 
            className="pl-8 h-8 text-xs" 
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
      </div>

      <ScrollArea className="flex-1 px-2">
        <div className="space-y-0.5 pb-4">
          {filtered.map((chapter, index) => {
            const StatusIcon = statusIcons[chapter.status]?.icon || Circle;
            const statusColor = statusIcons[chapter.status]?.color || 'text-muted-foreground';
            const isActive = chapter.id === activeChapterId;
            return (
              <button
                key={chapter.id}
                onClick={() => onSelect(chapter)}
                className={`w-full flex items-center gap-2 px-2.5 py-2 rounded-md text-left text-sm transition-colors
                  ${isActive ? 'bg-primary/10 text-primary font-medium' : 'text-foreground/70 hover:bg-muted'}`}
              >
                <GripVertical className="w-3 h-3 text-muted-foreground/50 flex-shrink-0" />
                <StatusIcon className={`w-3.5 h-3.5 flex-shrink-0 ${statusColor}`} />
                <div className="flex-1 min-w-0">
                  <p className="truncate text-xs">{chapter.title}</p>
                  <p className="text-xs text-muted-foreground">{(chapter.word_count || 0).toLocaleString()} palavras</p>
                </div>
              </button>
            );
          })}
        </div>
      </ScrollArea>

      <div className="p-3 border-t border-border">
        <Button size="sm" variant="outline" className="w-full gap-1.5 text-xs" onClick={onAdd} disabled={isAdding}>
          {isAdding ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
          Adicionar capítulo
        </Button>
      </div>
    </div>
  );
}