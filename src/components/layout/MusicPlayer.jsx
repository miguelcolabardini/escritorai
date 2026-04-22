import React from 'react';
import { useMusic } from '@/lib/MusicContext';
import { Play, Pause, Volume2 } from 'lucide-react';
import { Slider } from '@/components/ui/slider';

export default function MusicPlayer({ collapsed }) {
  const { TRACKS, activeTrack, isPlaying, volume, setVolume, playTrack, togglePlay } = useMusic();

  return (
    <div className={`border-t border-sidebar-border bg-sidebar transition-all duration-300 ${collapsed ? 'px-2 py-3' : 'px-3 py-3'}`}>
      {/* Track buttons */}
      <div className={`grid gap-1 mb-2 ${collapsed ? 'grid-cols-1' : 'grid-cols-2'}`}>
        {TRACKS.map((track) => {
          const isActive = activeTrack?.id === track.id;
          return (
            <button
              key={track.id}
              onClick={() => playTrack(track)}
              title={track.label}
              className={`flex items-center gap-1.5 px-2 py-1.5 rounded-md text-xs transition-all
                ${isActive && isPlaying
                  ? 'bg-sidebar-accent text-sidebar-accent-foreground font-medium'
                  : 'text-sidebar-foreground/60 hover:bg-sidebar-accent/40 hover:text-sidebar-foreground'
                }
                ${collapsed ? 'justify-center' : ''}
              `}
            >
              <span className="text-sm">{track.emoji}</span>
              {!collapsed && <span className="truncate">{track.label}</span>}
              {!collapsed && isActive && isPlaying && (
                <span className="ml-auto flex gap-0.5">
                  {[0,1,2].map(i => (
                    <span key={i} className="w-0.5 bg-sidebar-primary rounded-full animate-pulse-soft"
                      style={{ height: `${6 + i * 2}px`, animationDelay: `${i * 0.15}s` }} />
                  ))}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Controls */}
      {!collapsed && activeTrack && (
        <div className="flex items-center gap-2 mt-2 pt-2 border-t border-sidebar-border/50">
          <button
            onClick={togglePlay}
            className="w-7 h-7 flex items-center justify-center rounded-full bg-sidebar-primary text-sidebar-primary-foreground hover:opacity-80 flex-shrink-0 transition-opacity"
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          </button>
          <Volume2 className="w-3.5 h-3.5 text-sidebar-foreground/50 flex-shrink-0" />
          <Slider
            value={[volume * 100]}
            onValueChange={([v]) => setVolume(v / 100)}
            min={0} max={100} step={1}
            className="flex-1"
          />
        </div>
      )}
    </div>
  );
}