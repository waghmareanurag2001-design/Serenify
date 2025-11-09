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

const soundscapeThemes: { id: string; title: string; description: string; audioUrl: string }[] = [
    {
      id: "rain",
      title: "Gentle Rain",
      description: "Soothing rainfall to wash away stress.",
      audioUrl: "https://cdn.pixabay.com/audio/2022/10/21/audio_1821a7195d.mp3",
    },
    {
      id: "forest",
      title: "Forest Ambience",
      description: "The calming sounds of a vibrant forest.",
      audioUrl: "https://cdn.pixabay.com/audio/2022/08/04/audio_3b998e1e39.mp3",
    },
    {
      id: "ocean",
      title: "Ocean Waves",
      description: "Relax to the rhythm of ocean waves.",
      audioUrl: "https://cdn.pixabay.com/audio/2024/02/09/audio_497a7a1332.mp3",
    },
];

export default function RelaxationSoundscapesPage() {
  const [playingId, setPlayingId] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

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
            Relaxation Soundscapes
          </h1>
          <p className="text-muted-foreground mt-2 text-lg">
            A selection of audio experiences to help you relax and focus.
          </p>
        </header>

        {soundscapeThemes.length === 0 ? (
           <Card className="flex flex-col items-center justify-center p-12 text-center">
            <Music className="w-12 h-12 text-muted-foreground mb-4" />
            <CardTitle className="font-headline text-xl mb-2">No Soundscapes Available</CardTitle>
            <CardDescription>
              Please edit the source code to add your own audio files.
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
