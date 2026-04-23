import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Progress } from '@/components/ui/progress';
import { Link } from 'react-router-dom';
import { Swords, Clock } from 'lucide-react';
import { differenceInDays, parseISO } from 'date-fns';

export default function ActiveChallengeBanner() {
  const { data: challenges = [] } = useQuery({
    queryKey: ['challenges'],
    queryFn: () => base44.entities.Challenge.list('-created_date'),
  });

  const active = challenges.filter(c => c.status === 'ativo')[0];
  if (!active) return null;

  const progress = active.word_goal > 0 ? Math.min(100, Math.round(((active.words_written || 0) / active.word_goal) * 100)) : 0;
  const daysLeft = differenceInDays(parseISO(active.end_date), new Date());

  return (
    <Link to="/challenges">
      <div className="rounded-xl border border-primary/40 bg-primary/5 p-4 flex items-center gap-4 hover:bg-primary/10 transition-colors cursor-pointer">
        <div className="w-10 h-10 rounded-full bg-primary/15 flex items-center justify-center flex-shrink-0">
          <Swords className="w-5 h-5 text-primary" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-1.5">
            <p className="text-sm font-semibold truncate">🔥 {active.title}</p>
            <span className="text-xs text-muted-foreground flex items-center gap-1 ml-2 flex-shrink-0">
              <Clock className="w-3 h-3" /> {daysLeft > 0 ? `${daysLeft}d restantes` : 'Último dia!'}
            </span>
          </div>
          <Progress value={progress} className="h-1.5" />
          <p className="text-xs text-muted-foreground mt-1">
            {(active.words_written || 0).toLocaleString()} / {active.word_goal?.toLocaleString()} palavras · {progress}%
          </p>
        </div>
      </div>
    </Link>
  );
}