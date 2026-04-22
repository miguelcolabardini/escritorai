import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Sparkles, ArrowRight, RotateCcw, Loader2, MessageSquare, FileText, Search, Palette, PenTool } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import ReactMarkdown from 'react-markdown';

const quickActions = [
  { label: 'Continuar o texto', icon: ArrowRight, prompt: 'Continue o texto a partir de onde parou, mantendo o mesmo estilo e tom narrativo.' },
  { label: 'Reescrever trecho', icon: PenTool, prompt: 'Reescreva o seguinte trecho melhorando a qualidade literária, mantendo a mesma intenção:' },
  { label: 'Melhorar diálogos', icon: MessageSquare, prompt: 'Melhore os diálogos do trecho, tornando-os mais naturais e expressivos:' },
  { label: 'Resumir parágrafo', icon: FileText, prompt: 'Resuma o seguinte parágrafo de forma concisa:' },
  { label: 'Corrigir gramática', icon: Search, prompt: 'Corrija a gramática e ortografia do seguinte texto, mantendo o estilo original:' },
  { label: 'Mudar tom', icon: Palette, prompt: 'Reescreva o seguinte trecho com um tom mais poético e literário:' },
];

export default function AIPanel({ chapterContent, onInsert, embedded = false }) {
  const [instruction, setInstruction] = useState('');
  const [aiResponse, setAiResponse] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const callAI = async (prompt) => {
    setIsLoading(true);
    setAiResponse('');
    const context = chapterContent ? chapterContent.replace(/<[^>]*>/g, '').slice(-2000) : '';
    const fullPrompt = `Você é um assistente literário especializado. Mantenha a voz e o tom do texto existente. Responda apenas com o texto sugerido, sem explicações.\n\nContexto do capítulo:\n${context}\n\nInstrução: ${prompt}`;
    
    const result = await base44.integrations.Core.InvokeLLM({ prompt: fullPrompt });
    setAiResponse(result);
    setIsLoading(false);
  };

  const handleCustomPrompt = () => {
    if (!instruction.trim()) return;
    callAI(instruction);
  };

  return (
    <div className={embedded ? "flex flex-col h-full" : "w-72 border-l border-border bg-card flex flex-col h-full"}>
      {!embedded && (
        <div className="p-4 border-b border-border flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-primary" />
          <h3 className="font-semibold text-sm">Assistente IA</h3>
        </div>
      )}

      <ScrollArea className="flex-1">
        <div className="p-4 space-y-4">
          {/* Custom instruction */}
          <div className="space-y-2">
            <Textarea 
              placeholder="O que você quer que a IA faça?" 
              className="text-sm min-h-[60px] resize-none"
              value={instruction}
              onChange={e => setInstruction(e.target.value)}
            />
            <Button size="sm" className="w-full gap-1.5 bg-primary hover:bg-primary/90" onClick={handleCustomPrompt} disabled={isLoading || !instruction.trim()}>
              {isLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
              Gerar
            </Button>
          </div>

          <Separator />

          {/* Quick actions */}
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Ações rápidas</p>
            {quickActions.map((action) => (
              <Button
                key={action.label}
                variant="ghost"
                size="sm"
                className="w-full justify-start gap-2 text-xs h-8"
                onClick={() => callAI(action.prompt)}
                disabled={isLoading}
              >
                <action.icon className="w-3.5 h-3.5" />
                {action.label}
              </Button>
            ))}
          </div>

          {/* AI Response */}
          {(isLoading || aiResponse) && (
            <>
              <Separator />
              <div className="space-y-2">
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Resposta</p>
                {isLoading ? (
                  <div className="flex items-center gap-2 p-3 bg-muted/50 rounded-lg">
                    <Loader2 className="w-4 h-4 animate-spin text-primary" />
                    <span className="text-sm text-muted-foreground">Gerando...</span>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <div className="p-3 bg-muted/50 rounded-lg text-sm prose prose-sm max-w-none">
                      <ReactMarkdown>{aiResponse}</ReactMarkdown>
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" className="flex-1 gap-1 text-xs bg-primary hover:bg-primary/90" onClick={() => onInsert(aiResponse)}>
                        Inserir no texto
                      </Button>
                      <Button size="sm" variant="outline" className="gap-1 text-xs" onClick={() => callAI(instruction || quickActions[0].prompt)}>
                        <RotateCcw className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}