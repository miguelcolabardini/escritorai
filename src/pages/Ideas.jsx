import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Sparkles, Loader2, Save, Trash2, RefreshCw, Lightbulb, TrendingUp, Bookmark } from 'lucide-react';
import { toast } from 'sonner';

const genres = ['Romance', 'Fantasia', 'Ficção Científica', 'Terror', 'Thriller', 'Não-ficção', 'Autoajuda', 'Infantil'];
const moments = ['Início', 'Desenvolvimento', 'Clímax', 'Conclusão'];
const needTypes = ['Conflito', 'Personagem novo', 'Reviravolta', 'Subtrama', 'Diálogo', 'Descrição de cenário'];

export default function Ideas() {
  const queryClient = useQueryClient();
  const [genre, setGenre] = useState('');
  const [moment, setMoment] = useState('');
  const [needs, setNeeds] = useState([]);
  const [context, setContext] = useState('');
  const [generated, setGenerated] = useState([]);
  const [isGenerating, setIsGenerating] = useState(false);

  const { data: savedIdeas = [] } = useQuery({
    queryKey: ['ideas'],
    queryFn: () => base44.entities.Idea.list('-created_date'),
  });

  const saveIdeaMutation = useMutation({
    mutationFn: (idea) => base44.entities.Idea.create({ ...idea, source: 'ia' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ideas'] });
      toast.success('Ideia salva!');
    },
  });

  const deleteIdeaMutation = useMutation({
    mutationFn: (id) => base44.entities.Idea.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ideas'] });
      toast.success('Ideia removida');
    },
  });

  const generateIdeas = async () => {
    setIsGenerating(true);
    const prompt = `Gere 5 ideias criativas para um livro de ${genre || 'ficção'}. 
Momento da história: ${moment || 'qualquer'}.
O autor precisa de: ${needs.length > 0 ? needs.join(', ') : 'inspiração geral'}.
${context ? `Contexto: ${context}` : ''}
Retorne um JSON com array de 5 ideias.`;

    const result = await base44.integrations.Core.InvokeLLM({
      prompt,
      response_json_schema: {
        type: 'object',
        properties: {
          ideas: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                titulo: { type: 'string' },
                descricao: { type: 'string' },
              },
            },
          },
        },
      },
    });
    setGenerated(result.ideas || []);
    setIsGenerating(false);
  };

  const toggleNeed = (need) => {
    setNeeds(prev => prev.includes(need) ? prev.filter(n => n !== need) : [...prev, need]);
  };

  return (
    <div className="p-6 lg:p-8 max-w-6xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Ideias</h1>

      <Tabs defaultValue="generator">
        <TabsList className="mb-6">
          <TabsTrigger value="generator" className="gap-1.5"><Lightbulb className="w-4 h-4" /> Gerador</TabsTrigger>
          <TabsTrigger value="trending" className="gap-1.5"><TrendingUp className="w-4 h-4" /> Em alta</TabsTrigger>
          <TabsTrigger value="saved" className="gap-1.5"><Bookmark className="w-4 h-4" /> Salvas</TabsTrigger>
        </TabsList>

        <TabsContent value="generator" className="space-y-6">
          <Card className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div className="space-y-2">
                <Label>Gênero</Label>
                <Select value={genre} onValueChange={setGenre}>
                  <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
                  <SelectContent>{genres.map(g => <SelectItem key={g} value={g}>{g}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Momento da história</Label>
                <Select value={moment} onValueChange={setMoment}>
                  <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
                  <SelectContent>{moments.map(m => <SelectItem key={m} value={m}>{m}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2 mb-4">
              <Label>O que precisa?</Label>
              <div className="flex flex-wrap gap-3">
                {needTypes.map(need => (
                  <div key={need} className="flex items-center gap-2">
                    <Checkbox checked={needs.includes(need)} onCheckedChange={() => toggleNeed(need)} />
                    <span className="text-sm">{need}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-2 mb-4">
              <Label>Contexto (opcional)</Label>
              <Textarea placeholder="Descreva o contexto da sua história..." value={context} onChange={e => setContext(e.target.value)} />
            </div>

            <Button onClick={generateIdeas} disabled={isGenerating} className="gap-2 bg-primary hover:bg-primary/90">
              {isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              Gerar ideias com IA
            </Button>
          </Card>

          {generated.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {generated.map((idea, i) => (
                <Card key={i} className="p-5 hover:shadow-md transition-shadow">
                  <h3 className="font-semibold mb-2">{idea.titulo}</h3>
                  <p className="text-sm text-muted-foreground mb-4">{idea.descricao}</p>
                  <Button size="sm" variant="outline" className="gap-1.5" onClick={() => saveIdeaMutation.mutate({ title: idea.titulo, text: idea.descricao, genre })}>
                    <Save className="w-3.5 h-3.5" /> Salvar ideia
                  </Button>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="trending">
          <Card className="p-10 text-center">
            <TrendingUp className="w-12 h-12 mx-auto text-muted-foreground/30 mb-3" />
            <h3 className="font-semibold mb-1">Tópicos em alta</h3>
            <p className="text-sm text-muted-foreground mb-4">Descubra o que está em alta no mercado editorial.</p>
            <Button className="gap-2 bg-primary hover:bg-primary/90" onClick={async () => {
              const result = await base44.integrations.Core.InvokeLLM({
                prompt: 'Liste 6 tópicos em alta no mercado editorial brasileiro atual, com gênero e nível de popularidade.',
                add_context_from_internet: true,
                response_json_schema: { type: 'object', properties: { topics: { type: 'array', items: { type: 'object', properties: { name: { type: 'string' }, genre: { type: 'string' }, popularity: { type: 'number' } } } } } },
                model: 'gemini_3_flash',
              });
              setGenerated((result.topics || []).map(t => ({ titulo: t.name, descricao: `Gênero: ${t.genre} · Popularidade: ${t.popularity}/10` })));
            }}>
              <RefreshCw className="w-4 h-4" /> Buscar tendências
            </Button>
          </Card>
        </TabsContent>

        <TabsContent value="saved">
          {savedIdeas.length === 0 ? (
            <Card className="p-10 text-center">
              <Bookmark className="w-12 h-12 mx-auto text-muted-foreground/30 mb-3" />
              <p className="text-muted-foreground">Nenhuma ideia salva ainda.</p>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {savedIdeas.map(idea => (
                <Card key={idea.id} className="p-5">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-semibold">{idea.title}</h3>
                      <p className="text-sm text-muted-foreground mt-1">{idea.text}</p>
                    </div>
                    <Button variant="ghost" size="icon" className="text-destructive h-8 w-8" onClick={() => deleteIdeaMutation.mutate(idea.id)}>
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}