import React, { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { FileText, BookOpen, Target, Flame } from 'lucide-react';
import MetricCard from '../components/dashboard/MetricCard';
import ContinueWriting from '../components/dashboard/ContinueWriting';
import AlertsList from '../components/dashboard/AlertsList';
import QuoteOfDay from '../components/dashboard/QuoteOfDay';
import ActiveChallengeBanner from '../components/dashboard/ActiveChallengeBanner';

export default function Dashboard() {
  const { user } = useOutletContext();

  const { data: books = [] } = useQuery({
    queryKey: ['books'],
    queryFn: () => base44.entities.Book.list('-updated_date'),
  });

  const { data: alerts = [] } = useQuery({
    queryKey: ['alerts'],
    queryFn: () => base44.entities.Alert.filter({ is_read: false }, '-created_date', 10),
  });

  const { data: sessions = [] } = useQuery({
    queryKey: ['sessions-today'],
    queryFn: () => base44.entities.WritingSession.filter({ date: new Date().toISOString().split('T')[0] }),
  });

  const totalWords = books.reduce((sum, b) => sum + (b.total_words || 0), 0);
  const activeBooks = books.filter(b => b.status !== 'Concluído').length;
  const todayWords = sessions.reduce((sum, s) => sum + (s.words_written || 0), 0);
  const lastBook = books[0];

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Bom dia';
    if (hour < 18) return 'Boa tarde';
    return 'Boa noite';
  };

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl lg:text-3xl font-bold">
          {getGreeting()}, {user?.full_name?.split(' ')[0] || 'Escritor'}! ✍️
        </h1>
        <p className="text-muted-foreground mt-1">Vamos escrever algo incrível hoje.</p>
      </div>

      {/* Quote of Day */}
      <QuoteOfDay genre={lastBook?.genre} />

      {/* Active Challenge Banner */}
      <ActiveChallengeBanner />

      {/* Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard icon={FileText} label="Total de palavras" value={totalWords.toLocaleString()} color="primary" />
        <MetricCard icon={BookOpen} label="Livros ativos" value={activeBooks} color="secondary" />
        <MetricCard icon={Target} label="Palavras hoje" value={todayWords.toLocaleString()} subtitle="Meta: 1.000" color="accent" />
        <MetricCard icon={Flame} label="Sequência" value="0 dias" subtitle="Escreva para começar!" color="destructive" />
      </div>

      {/* Continue Writing */}
      <ContinueWriting book={lastBook} />

      {/* Alerts */}
      <AlertsList alerts={alerts} />
    </div>
  );
}