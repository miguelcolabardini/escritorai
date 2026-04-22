import React, { useState, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Textarea } from '@/components/ui/textarea';
import { ImageIcon, Loader2, Download, Sparkles, Trash2, Info, Plus } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';

export default function SceneVision({ chapterContent, chapterTitle }) {
  const [scenes, setScenes] = useState([]);
  const [customPrompt, setCustomPrompt] = useState('');
  const [isExtracting, setIsExtracting] = useState(false);
  const [generatingIdx, setGeneratingIdx] = useState(null);

  // Auto-extract scenes from chapter using AI
  const extractScenes = useCallback(async () => {
    const plainText = chapterContent?.replace(/<[^>]*>/g, '').trim();
    if (!plainText || plainText.length < 100) return;

    setIsExtracting(true);

    const result = await base44.integrations.Core.InvokeLLM({
      prompt: `Analise o seguinte trecho literário e identifique até 4 cenas visuais importantes.
Para cada cena, crie uma descrição visual concisa (em inglês) que possa ser usada para gerar uma imagem conceitual no estilo de ilustração editorial/concept art.
A descrição deve focar nos elementos visuais: ambiente, iluminação, personagens, atmosfera.

Texto:
${plainText.slice(0, 3000)}`,
      response_json_schema: {
        type: 'object',
        properties: {
          scenes: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                title: { type: 'string' },
                description_pt: { type: 'string' },
                image_prompt: { type: 'string' },
              }
            }
          }
        }
      }
    });

    const extracted = (result.scenes || []).map(s => ({ ...s, imageUrl: null }));
    setScenes(prev => [...prev, ...extracted]);
    setIsExtracting(false);
    toast.success(`${extracted.length} cenas extraídas!`);
  }, [chapterContent]);

  // Generate image for a specific scene
  const generateImage = useCallback(async (idx) => {
    setGeneratingIdx(idx);
    const scene = scenes[idx];
    const prompt = `${scene.image_prompt}. Editorial illustration style, concept art, painterly, cinematic lighting, book cover quality, literary fiction aesthetic, soft colors, detailed environment`;

    const { url } = await base44.integrations.Core.GenerateImage({ prompt });

    setScenes(prev => prev.map((s, i) => i === idx ? { ...s, imageUrl: url } : s));
    setGeneratingIdx(null);
    toast.success('Imagem gerada!');
  }, [scenes]);

  // Add custom scene manually
  const addCustomScene = async () => {
    if (!customPrompt.trim()) return;
    const newScene = {
      title: 'Cena personalizada',
      description_pt: customPrompt,
      image_prompt: customPrompt,
      imageUrl: null,
    };
    const idx = scenes.length;
    setScenes(prev => [...prev, newScene]);
    setCustomPrompt('');
    // Auto-generate
    setGeneratingIdx(idx);
    const prompt = `${customPrompt}. Editorial illustration style, concept art, painterly, cinematic lighting, book cover quality, literary fiction aesthetic`;
    const { url } = await base44.integrations.Core.GenerateImage({ prompt });
    setScenes(prev => prev.map((s, i) => i === idx ? { ...s, imageUrl: url } : s));
    setGeneratingIdx(null);
    toast.success('Imagem gerada!');
  };

  const removeScene = (idx) => {
    setScenes(prev => prev.filter((_, i) => i !== idx));
  };

  const downloadImage = (url, title) => {
    const a = document.createElement('a');
    a.href = url;
    a.download = `${title || 'cena'}.png`;
    a.target = '_blank';
    a.click();
  };

  return (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b border-border">
        <div className="flex items-center gap-2 mb-3">
          <ImageIcon className="w-4 h-4 text-primary" />
          <h3 className="font-semibold text-sm">Visualização de Cenas</h3>
        </div>

        <Button
          size="sm"
          className="w-full gap-1.5 text-xs bg-primary hover:bg-primary/90 mb-3"
          onClick={extractScenes}
          disabled={isExtracting || !chapterContent}
        >
          {isExtracting
            ? <><Loader2 className="w-3.5 h-3.5 animate-spin" /> Extraindo cenas...</>
            : <><Sparkles className="w-3.5 h-3.5" /> Extrair cenas do capítulo</>}
        </Button>

        {/* Custom scene */}
        <div className="flex gap-1.5">
          <Textarea
            placeholder="Descreva uma cena para gerar imagem..."
            className="text-xs min-h-[48px] resize-none"
            value={customPrompt}
            onChange={e => setCustomPrompt(e.target.value)}
          />
          <Button
            size="icon"
            variant="outline"
            className="h-auto shrink-0"
            onClick={addCustomScene}
            disabled={!customPrompt.trim() || generatingIdx !== null}
          >
            <Plus className="w-4 h-4" />
          </Button>
        </div>

        {scenes.length === 0 && !isExtracting && (
          <p className="text-xs text-muted-foreground mt-2 flex items-start gap-1.5">
            <Info className="w-3.5 h-3.5 mt-0.5 shrink-0" />
            Extraia cenas automaticamente ou descreva manualmente para criar um moodboard visual.
          </p>
        )}
      </div>

      <ScrollArea className="flex-1">
        <div className="p-3 space-y-4">
          {scenes.map((scene, idx) => (
            <div key={idx} className="border border-border rounded-xl overflow-hidden bg-card">
              {/* Image area */}
              <div className="relative aspect-video bg-muted flex items-center justify-center">
                {scene.imageUrl ? (
                  <img
                    src={scene.imageUrl}
                    alt={scene.title}
                    className="w-full h-full object-cover"
                  />
                ) : generatingIdx === idx ? (
                  <div className="flex flex-col items-center gap-2">
                    <Loader2 className="w-6 h-6 animate-spin text-primary" />
                    <span className="text-xs text-muted-foreground">Gerando imagem...</span>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-2 text-muted-foreground/50">
                    <ImageIcon className="w-8 h-8" />
                    <span className="text-xs">Sem imagem</span>
                  </div>
                )}

                {/* Overlay actions */}
                {scene.imageUrl && (
                  <div className="absolute top-2 right-2 flex gap-1">
                    <Button
                      size="icon"
                      variant="secondary"
                      className="h-6 w-6 opacity-80 hover:opacity-100"
                      onClick={() => downloadImage(scene.imageUrl, scene.title)}
                    >
                      <Download className="w-3 h-3" />
                    </Button>
                  </div>
                )}
              </div>

              {/* Scene info */}
              <div className="p-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-foreground truncate">{scene.title}</p>
                    <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2 leading-relaxed">
                      {scene.description_pt}
                    </p>
                  </div>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-6 w-6 shrink-0 text-muted-foreground hover:text-destructive"
                    onClick={() => removeScene(idx)}
                  >
                    <Trash2 className="w-3 h-3" />
                  </Button>
                </div>

                {!scene.imageUrl && generatingIdx !== idx && (
                  <Button
                    size="sm"
                    variant="outline"
                    className="w-full mt-2 gap-1.5 text-xs h-7"
                    onClick={() => generateImage(idx)}
                    disabled={generatingIdx !== null}
                  >
                    <Sparkles className="w-3 h-3" />
                    Gerar imagem
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}