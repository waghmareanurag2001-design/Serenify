"use client";

import React, { useState, useRef } from "react";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Music, Play, Pause } from "lucide-react";
import { cn } from "@/lib/utils";
import { useTranslation } from "@/hooks/use-translation";

export default function RelaxationSoundscapesPage() {
  const [playingId, setPlayingId] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const { t } = useTranslation();

  const soundscapeThemes: { id: string; title: string; description: string; audioUrl: string }[] = [
      {
        id: "rain",
        title: t('soundscapes.rainTitle'),
        description: t('soundscapes.rainDescription'),
        audioUrl: "https://cdn.pixabay.com/audio/2022/10/21/audio_1821a7195d.mp3",
      },
      {
        id: "forest",
        title: t('soundscapes.forestTitle'),
        description: t('soundscapes.forestDescription'),
        audioUrl: "https://cdn.pixabay.com/audio/2022/08/04/audio_3b998e1e39.mp3",
      },
      {
        id: "ocean",
        title: t('soundscapes.oceanTitle'),
        description: t('soundscapes.oceanDescription'),
        audioUrl: "https://cdn.pixabay.com/audio/2024/02/09/audio_497a7a1332.mp3",
      },
  ];

  const togglePlay = (id: string, audioUrl: string) => {
    if (playingId === id) {
      audioRef.current?.pause();
      setPlayingId(null);
    } else {
      if (audioRef.current) {
        audioRef.current.pause();
      }
      // Stop any previously playing audio before starting a new one.
      if (audioRef.current && !audioRef.current.paused) {
          audioRef.current.pause();
      }

      const newAudio = new Audio(audioUrl);
      newAudio.loop = true; // Loop the audio
      newAudio.play().catch(e => console.error("Error playing audio:", e));; // Play the new audio
      
      newAudio.onpause = () => {
        // When the audio is paused (either by user or code), update the state
        if (playingId === id) {
          setPlayingId(null);
        }
      };

      newAudio.onplay = () => {
        setPlayingId(id);
      }
      
      audioRef.current = newAudio;
      setPlayingId(id);
    }
  };

  // Stop sound when the component unmounts
  React.useEffect(() => {
    return () => {
      audioRef.current?.pause();
    };
  }, []);

  return (
    <main className="p-4 sm:p-6 md:p-8">
      <div className="max-w-4xl mx-auto">
        <header className="mb-8">
          <h1 className="font-headline text-3xl md:text-4xl font-bold text-foreground">
            {t('soundscapes.pageTitle')}
          </h1>
          <p className="text-muted-foreground mt-2 text-lg">
            {t('soundscapes.pageSubtitle')}
          </p>
        </header>

        {soundscapeThemes.length === 0 ? (
           <Card className="flex flex-col items-center justify-center p-12 text-center">
            <Music className="w-12 h-12 text-muted-foreground mb-4" />
            <CardTitle className="font-headline text-xl mb-2">{t('soundscapes.noSoundscapesTitle')}</CardTitle>
            <CardDescription>
              {t('soundscapes.noSoundscapesDescription')}
            </CardDescription>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {soundscapeThemes.map((theme) => {
              const isPlaying = playingId === theme.id;
              return (
                <Card
                  key={theme.id}
                  onClick={() => togglePlay(theme.id, theme.audioUrl)}
                  className={cn("flex flex-col p-6 cursor-pointer transition-shadow hover:shadow-lg", isPlaying && "shadow-lg ring-2 ring-primary")}
                >
                  <div className="flex items-center gap-4">
                    <div className="bg-primary/10 p-3 rounded-lg">
                      {isPlaying ? (
                        <Pause className="w-6 h-6 text-primary" />
                      ) : (
                        <Play className="w-6 h-6 text-primary" />
                      )}
                    </div>
                    <div>
                      <CardTitle className="font-headline text-xl">{theme.title}</CardTitle>
                      <CardDescription className="pt-1">{theme.description}</CardDescription>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
