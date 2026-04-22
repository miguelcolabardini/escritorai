import React, { createContext, useContext, useRef, useState, useEffect } from 'react';

const TRACKS = [
  {
    id: 'jazz',
    label: 'Jazz Café',
    emoji: '🎷',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
  },
  {
    id: 'rain',
    label: 'Chuva Noturna',
    emoji: '🌧️',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
  },
  {
    id: 'lofi',
    label: 'Lo-fi Blues',
    emoji: '📻',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
  },
  {
    id: 'piano',
    label: 'Piano Solo',
    emoji: '🎹',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3',
  },
];

const MusicContext = createContext();

export function MusicProvider({ children }) {
  const [activeTrack, setActiveTrack] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.4);
  const audioRef = useRef(null);

  useEffect(() => {
    if (!audioRef.current) {
      audioRef.current = new Audio();
      audioRef.current.loop = true;
    }
    audioRef.current.volume = volume;
  }, []);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

  const playTrack = (track) => {
    if (!audioRef.current) return;
    if (activeTrack?.id === track.id && isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
      return;
    }
    if (activeTrack?.id !== track.id) {
      audioRef.current.src = track.url;
      audioRef.current.load();
      setActiveTrack(track);
    }
    audioRef.current.play().catch(() => {});
    setIsPlaying(true);
  };

  const togglePlay = () => {
    if (!audioRef.current || !activeTrack) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play().catch(() => {});
      setIsPlaying(true);
    }
  };

  const stop = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setIsPlaying(false);
  };

  return (
    <MusicContext.Provider value={{ TRACKS, activeTrack, isPlaying, volume, setVolume, playTrack, togglePlay, stop }}>
      {children}
    </MusicContext.Provider>
  );
}

export function useMusic() {
  return useContext(MusicContext);
}