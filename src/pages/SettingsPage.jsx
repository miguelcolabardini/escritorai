import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { User, Crown, Save, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

export default function SettingsPage() {
  const [user, setUser] = useState(null);
  const [bio, setBio] = useState('');
  const [genres, setGenres] = useState('');
  const [dailyGoal, setDailyGoal] = useState(1000);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    base44.auth.me().then(u => {
      setUser(u);
      setBio(u.bio || '');
      setGenres(u.genres || '');
      setDailyGoal(u.daily_goal || 1000);
    });
  }, []);

  const handleSave = async () => {
    setSaving(true);
    await base44.auth.updateMe({ bio, genres, daily_goal: dailyGoal });
    setSaving(false);
    toast.success('Configurações salvas!');
  };

  return (
    <div className="p-6 lg:p-8 max-w-3xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold">Configurações</h1>

      {/* Profile */}
      <Card className="p-6">
        <div className="flex items-center gap-2 mb-5">
          <User className="w-5 h-5 text-primary" />
          <h2 className="font-semibold">Perfil</h2>
        </div>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Nome</Label>
            <Input value={user?.full_name || ''} disabled className="bg-muted/50" />
          </div>
          <div className="space-y-2">
            <Label>E-mail</Label>
            <Input value={user?.email || ''} disabled className="bg-muted/50" />
          </div>
          <div className="space-y-2">
            <Label>Bio de autor</Label>
            <Textarea value={bio} onChange={e => setBio(e.target.value)} placeholder="Conte um pouco sobre você..." />
          </div>
          <div className="space-y-2">
            <Label>Gêneros que escreve</Label>
            <Input value={genres} onChange={e => setGenres(e.target.value)} placeholder="Ex: Fantasia, Romance, Terror" />
          </div>
        </div>
      </Card>

      {/* Writing preferences */}
      <Card className="p-6">
        <h2 className="font-semibold mb-4">Preferências de escrita</h2>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Meta diária padrão (palavras)</Label>
            <Input type="number" value={dailyGoal} onChange={e => setDailyGoal(parseInt(e.target.value) || 0)} />
          </div>
        </div>
      </Card>

      {/* Plan */}
      <Card className="p-6">
        <div className="flex items-center gap-2 mb-4">
          <Crown className="w-5 h-5 text-accent" />
          <h2 className="font-semibold">Plano atual</h2>
        </div>
        <Badge className="bg-muted text-muted-foreground mb-3">Plano Grátis</Badge>
        <p className="text-sm text-muted-foreground mb-4">1 livro ativo · 10 chamadas IA/mês</p>
        <Separator className="my-4" />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            { name: 'Grátis', price: 'R$0', features: '1 livro · 10 IA/mês', current: true },
            { name: 'Pro', price: 'R$29/mês', features: '5 livros · IA ilimitada · Capas' },
            { name: 'Ilimitado', price: 'R$59/mês', features: 'Tudo ilimitado · Voz do Autor' },
          ].map(plan => (
            <div key={plan.name} className={`p-4 rounded-lg border ${plan.current ? 'border-primary bg-primary/5' : 'border-border'}`}>
              <h3 className="font-semibold text-sm">{plan.name}</h3>
              <p className="text-lg font-bold mt-1">{plan.price}</p>
              <p className="text-xs text-muted-foreground mt-2">{plan.features}</p>
            </div>
          ))}
        </div>
      </Card>

      <Button onClick={handleSave} className="gap-2 bg-primary hover:bg-primary/90" disabled={saving}>
        {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
        Salvar configurações
      </Button>
    </div>
  );
}