"use client";

import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Music } from "lucide-react";

const soundscapeThemes = [
  {
    id: "rain",
    title: "Gentle Rain",
    description: "Listen to the calming sound of falling rain.",
    audioUrl: "https://storage.googleapis.com/studiopanda-assets/rain.mp3",
    icon: Music,
  },
  {
    id: "forest",
    title: "Forest Ambiance",
    description: "Immerse yourself in the sounds of a peaceful forest.",
    audioUrl: "https://storage.googleapis.com/studiopanda-assets/forest.mp3",
    icon: Music,
  },
  {
    id: "waves",
    title: "Ocean Waves",
    description: "Relax to the rhythm of calm ocean waves.",
    audioUrl: "https://storage.googleapis.com/studiopanda-assets/waves.mp3",
    icon: Music,
  },
  {
    id: "fireplace",
    title: "Crackling Fireplace",
    description: "Cozy up to the warm sound of a crackling fire.",
    audioUrl: "https://storage.googleapis.com/studiopanda-assets/fireplace.mp3",
    icon: Music,
  },
];

export default function RelaxationSoundscapesPage() {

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
            const Icon = theme.icon;
            return (
                <Card key={theme.id} className="flex flex-col p-6">
                  <div className="flex items-center gap-4 mb-4">
                      <div className="bg-primary/10 p-3 rounded-lg">
                          <Icon className="w-6 h-6 text-primary" />
                      </div>
                      <div>
                          <CardTitle className="font-headline text-xl">{theme.title}</CardTitle>
                          <CardDescription className="pt-1">{theme.description}</CardDescription>
                      </div>
                  </div>
                  <div className="w-full flex-1 flex items-end">
                      <audio controls src={theme.audioUrl} id={`audio-${theme.id}`} className="w-full"></audio>
                  </div>
                </Card>
            )
        })}
        </div>
      </div>
    </main>
  );
}
