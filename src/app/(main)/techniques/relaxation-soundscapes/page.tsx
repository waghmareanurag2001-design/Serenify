
"use client";

import { useState, useRef } from "react";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Music, Play, Pause } from "lucide-react";
import { cn } from "@/lib/utils";

const soundscapeThemes = [
  {
    id: "rain",
    title: "Gentle Rain",
    description: "Listen to the calming sound of falling rain.",
    audioUrl: "https://storage.googleapis.com/studiopanda-assets/rain.mp3",
  },
  {
    id: "forest",
    title: "Forest Ambiance",
    description: "Immerse yourself in the sounds of a peaceful forest.",
    audioUrl: "https://storage.googleapis.com/studiopanda-assets/forest.mp3",
  },
  {
    id: "waves",
    title: "Ocean Waves",
    description: "Relax to the rhythm of calm ocean waves.",
    audioUrl: "https://storage.googleapis.com/studiopanda-assets/waves.mp3",
  },
  {
    id: "fireplace",
    title: "Crackling Fireplace",
    description: "Cozy up to the warm sound of a crackling fire.",
    audioUrl: "https://storage.googleapis.com/studiopanda-assets/fireplace.mp3",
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
      const newAudio = new Audio(audioUrl);
      newAudio.play();
      newAudio.onended = () => setPlayingId(null);
      audioRef.current = newAudio;
      setPlayingId(id);
    }
  };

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

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {soundscapeThemes.map((theme) => {
            const isPlaying = playingId === theme.id;
            return (
              <Card
                key={theme.id}
                onClick={() => togglePlay(theme.id, theme.audioUrl)}
                className={cn("flex flex-col p-6 cursor-pointer transition-shadow hover:shadow-lg", isPlaying && "shadow-lg ring-2 ring-primary")}
              >
                <div className="flex items-center gap-4 mb-4">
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
                {/* The audio element is now controlled programmatically */}
              </Card>
            );
          })}
        </div>
      </div>
    </main>
  );
}
