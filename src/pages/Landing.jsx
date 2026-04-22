import React from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  PenTool, BookOpen, Sparkles, Users, Palette, Calendar, 
  ArrowRight, Check, Star, Zap, Target, Shield 
} from 'lucide-react';
import { base44 } from '@/api/base44Client';

const features = [
  { icon: PenTool, title: 'Editor Poderoso', desc: 'Editor de texto rico com salvamento automático, modo foco e organização por capítulos.' },
  { icon: Sparkles, title: 'IA Assistente', desc: 'Continue textos, melhore diálogos, corrija gramática e muito mais com inteligência artificial.' },
  { icon: BookOpen, title: 'Organização Total', desc: 'Gerencie livros, capítulos, personagens e ideias em um só lugar.' },
  { icon: Palette, title: 'Capas com IA', desc: 'Gere capas profissionais para seus livros usando inteligência artificial.' },
  { icon: Calendar, title: 'Agenda Editorial', desc: 'Defina metas, acompanhe seu progresso e nunca perca um prazo.' },
  { icon: Users, title: 'Personagens Vivos', desc: 'Crie perfis detalhados e analise consistência com IA.' },
];

const steps = [
  { num: '01', title: 'Crie seu projeto', desc: 'Defina título, gênero, sinopse e meta de palavras.' },
  { num: '02', title: 'Escreva com IA', desc: 'Use o editor com assistente de IA para escrever mais rápido.' },
  { num: '03', title: 'Publique seu livro', desc: 'Gere a capa, revise e exporte para publicação.' },
];

const plans = [
  { name: 'Grátis', price: 'R$0', period: '/mês', features: ['1 livro ativo', '10 chamadas IA/mês', 'Editor completo', 'Organização por capítulos'], highlighted: false },
  { name: 'Pro', price: 'R$29', period: '/mês', features: ['5 livros ativos', 'IA ilimitada', '5 capas/mês', 'Leitor beta', 'Marketplace', 'Suporte prioritário'], highlighted: true },
  { name: 'Ilimitado', price: 'R$59', period: '/mês', features: ['Tudo ilimitado', 'Voz do Autor', 'Exportação KDP', 'Backup automático', 'API Access', 'Suporte VIP'], highlighted: false },
];

export default function Landing() {
  return (
    <div className="min-h-screen bg-background">
      {/* Nav */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <PenTool className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="font-bold text-lg">EscritorAI</span>
          </div>
          <Button onClick={() => base44.auth.redirectToLogin()} className="bg-primary hover:bg-primary/90">
            Começar grátis
          </Button>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-32 pb-20 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <Badge className="bg-primary/10 text-primary border-primary/20 mb-6 px-4 py-1.5">
            <Zap className="w-3.5 h-3.5 mr-1.5" /> Plataforma para escritores
          </Badge>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight">
            Do rascunho à publicação,
            <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent"> com IA ao seu lado.</span>
          </h1>
          <p className="mt-6 text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            Crie, organize e publique seus livros com o poder da inteligência artificial. Editor profissional, gerador de ideias, capas e muito mais.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center mt-10">
            <Button size="lg" onClick={() => base44.auth.redirectToLogin()} className="bg-primary hover:bg-primary/90 gap-2 text-base px-8">
              Começar grátis <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-6 bg-card/50">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold">Tudo que você precisa para escrever</h2>
            <p className="text-muted-foreground mt-3">Ferramentas profissionais pensadas para escritores.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f, i) => (
              <Card key={i} className="p-6 hover:shadow-lg transition-all duration-300 group">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                  <f.icon className="w-6 h-6 text-primary" />
                </div>
                <h3 className="font-semibold text-lg mb-2">{f.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 px-6">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold">Como funciona</h2>
            <p className="text-muted-foreground mt-3">Três passos simples para começar.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {steps.map((step, i) => (
              <div key={i} className="text-center">
                <div className="text-5xl font-extrabold text-primary/15 mb-3">{step.num}</div>
                <h3 className="font-semibold text-lg mb-2">{step.title}</h3>
                <p className="text-sm text-muted-foreground">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="py-20 px-6 bg-card/50">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold">Planos</h2>
            <p className="text-muted-foreground mt-3">Escolha o plano ideal para você.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {plans.map((plan, i) => (
              <Card key={i} className={`p-8 relative ${plan.highlighted ? 'border-primary shadow-xl scale-105' : ''}`}>
                {plan.highlighted && <Badge className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground">Mais popular</Badge>}
                <h3 className="font-bold text-xl">{plan.name}</h3>
                <div className="mt-4 mb-6">
                  <span className="text-4xl font-extrabold">{plan.price}</span>
                  <span className="text-muted-foreground">{plan.period}</span>
                </div>
                <div className="space-y-3 mb-8">
                  {plan.features.map((f, j) => (
                    <div key={j} className="flex items-center gap-2 text-sm">
                      <Check className="w-4 h-4 text-primary flex-shrink-0" />
                      <span>{f}</span>
                    </div>
                  ))}
                </div>
                <Button className={`w-full ${plan.highlighted ? 'bg-primary hover:bg-primary/90' : ''}`} variant={plan.highlighted ? 'default' : 'outline'}
                  onClick={() => base44.auth.redirectToLogin()}>
                  {plan.name === 'Grátis' ? 'Começar grátis' : 'Assinar agora'}
                </Button>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold">O que dizem nossos escritores</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { name: 'Ana Clara', role: 'Romancista', text: 'O EscritorAI transformou minha forma de escrever. A IA me ajuda a superar bloqueios criativos.' },
              { name: 'Rafael Santos', role: 'Autor de Fantasia', text: 'Organizar capítulos e personagens ficou muito mais fácil. Recomendo para todo escritor.' },
              { name: 'Marina Costa', role: 'Não-ficção', text: 'As metas diárias me mantêm motivada. Já escrevi dois livros usando a plataforma!' },
            ].map((t, i) => (
              <Card key={i} className="p-6">
                <div className="flex gap-1 mb-4">{[...Array(5)].map((_, j) => <Star key={j} className="w-4 h-4 fill-accent text-accent" />)}</div>
                <p className="text-sm text-muted-foreground mb-4 leading-relaxed">"{t.text}"</p>
                <div>
                  <p className="font-semibold text-sm">{t.name}</p>
                  <p className="text-xs text-muted-foreground">{t.role}</p>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-10 px-6">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <PenTool className="w-5 h-5 text-primary" />
            <span className="font-bold">EscritorAI</span>
          </div>
          <p className="text-sm text-muted-foreground">© 2026 EscritorAI. Todos os direitos reservados.</p>
        </div>
      </footer>
    </div>
  );
}