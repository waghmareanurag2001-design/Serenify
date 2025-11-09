
"use client";

import { useState } from "react";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, PlayCircle, Music } from "lucide-react";
import { generateSoundscapeAudio } from "@/ai/flows/generate-soundscape-audio";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

const soundscapeThemes = [
  {
    id: "rain",
    title: "Gentle Rain",
    description: "Listen to the calming sound of falling rain.",
    prompt: "The sound of gentle rain falling on leaves and a rooftop. Soft, without thunder.",
    icon: Music,
  },
  {
    id: "forest",
    title: "Forest Ambiance",
    description: "Immerse yourself in the sounds of a peaceful forest.",
    prompt: "The ambient sound of a quiet forest, with birds chirping softly and a gentle breeze rustling the leaves.",
    icon: Music,
  },
  {
    id: "waves",
    title: "Ocean Waves",
    description: "Relax to the rhythm of calm ocean waves.",
    prompt: "The sound of calm, gentle ocean waves washing onto a sandy shore.",
    icon: Music,
  },
  {
    id: "fireplace",
    title: "Crackling Fireplace",
    description: "Cozy up to the warm sound of a crackling fire.",
    prompt: "The sound of a crackling fireplace, with occasional soft pops of wood burning.",
    icon: Music,
  },
];

export default function RelaxationSoundscapesPage() {
  const [generatedAudio, setGeneratedAudio] = useState<{ [key: string]: string | null }>({});
  const [loadingStates, setLoadingStates] = useState<{ [key: string]: boolean }>({});
  const [error, setError] = useState<string | null>(null);

  const handleGenerateAudio = async (themeId: string, prompt: string) => {
    if (generatedAudio[themeId]) {
      const audioElement = document.getElementById(`audio-${themeId}`) as HTMLAudioElement;
      if (audioElement) {
        audioElement.play();
      }
      return;
    }
    
    setLoadingStates((prev) => ({ ...prev, [themeId]: true }));
    setError(null);

    try {
      const result = await generateSoundscapeAudio(prompt);
      if (result) {
        setGeneratedAudio((prev) => ({ ...prev, [themeId]: result }));
        // Audio will now be playable via the <audio> controls
      } else {
        throw new Error("Audio generation failed to return a result.");
      }
    } catch (err) {
      console.error("Error generating audio:", err);
      setError("Sorry, we couldn't create the soundscape right now. Please try again later.");
    } finally {
      setLoadingStates((prev) => ({ ...prev, [themeId]: false }));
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
            Create a unique audio experience to help you relax and focus.
          </p>
        </header>
        
        {error && (
            <Alert variant="destructive" className="mb-6">
                <AlertTitle>Generation Failed</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
            </Alert>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {soundscapeThemes.map((theme) => {
            const Icon = theme.icon;
            return (
                <Card key={theme.id} className="flex flex-col sm:flex-row items-center justify-between p-6">
                <div className="flex items-center gap-4 mb-4 sm:mb-0">
                    <div className="bg-primary/10 p-3 rounded-lg">
                        <Icon className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                        <CardTitle className="font-headline text-xl">{theme.title}</CardTitle>
                        <CardDescription className="pt-1">{theme.description}</CardDescription>
                    </div>
                </div>
                <div className="w-full sm:w-auto">
                    {generatedAudio[theme.id] ? (
                         <audio controls src={generatedAudio[theme.id]!} id={`audio-${theme.id}`} className="w-full"></audio>
                    ) : (
                        <Button 
                            onClick={() => handleGenerateAudio(theme.id, theme.prompt)} 
                            disabled={loadingStates[theme.id]}
                            className="w-full"
                        >
                            {loadingStates[theme.id] ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Creating...
                            </>
                            ) : (
                            <>
                                <PlayCircle className="mr-2 h-4 w-4" />
                                Generate
                            </>
                            )}
                        </Button>
                    )}
                </div>
                </Card>
            )
        })}
        </div>
      </div>
    </main>
  );
}
