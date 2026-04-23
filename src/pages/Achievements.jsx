import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Trophy } from 'lucide-react';
import { ACHIEVEMENTS, CATEGORY_LABELS } from '@/lib/achievements';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export default function Achievements() {
  const { data: unlocked = [] } = useQuery({
    queryKey: ['achievements'],
    queryFn: () => base44.entities.Achievement.list('-unlocked_at'),
  });

  const unlockedKeys = new Set(unlocked.map(a => a.key));
  const categories = ['escrita', 'consistencia', 'criatividade', 'comunidade'];

  return (
    <div className="p-6 lg:p-8 max-w-5xl mx-auto">
      <div className="flex items-center gap-3 mb-2">
        <Trophy className="w-7 h-7 text-secondary" />
        <h1 className="text-2xl font-bold font-playfair">Conquistas</h1>
      </div>
      <p className="text-muted-foreground mb-8">
        {unlocked.length} de {ACHIEVEMENTS.length} conquistas desbloqueadas
      </p>

      <div className="space-y-8">
        {categories.map(cat => {
          const items = ACHIEVEMENTS.filter(a => a.category === cat);
          const doneCount = items.filter(a => unlockedKeys.has(a.key)).length;
          return (
            <div key={cat}>
              <div className="flex items-center gap-2 mb-4">
                <h2 className="text-base font-semibold capitalize">{CATEGORY_LABELS[cat]}</h2>
                <Badge variant="outline" className="text-xs">{doneCount}/{items.length}</Badge>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                {items.map(ach => {
                  const done = unlockedKeys.has(ach.key);
                  const unlockedData = unlocked.find(u => u.key === ach.key);
                  return (
                    <Card
                      key={ach.key}
                      className={`p-4 text-center transition-all ${
                        done
                          ? 'border-secondary/50 bg-secondary/5 shadow-md'
                          : 'opacity-40 grayscale'
                      }`}
                    >
                      <div className="text-3xl mb-2">{ach.emoji}</div>
                      <p className="text-xs font-semibold leading-tight">{ach.title}</p>
                      <p className="text-[10px] text-muted-foreground mt-1 leading-tight">{ach.description}</p>
                      {done && unlockedData?.unlocked_at && (
                        <p className="text-[10px] text-secondary mt-2 font-medium">
                          {format(new Date(unlockedData.unlocked_at), "dd 'de' MMM yyyy", { locale: ptBR })}
                        </p>
                      )}
                    </Card>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}