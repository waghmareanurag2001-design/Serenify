"use client";

import { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, Wand2 } from "lucide-react";
import { generateMeditationVideo } from "@/ai/flows/generate-meditation-video";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export default function GuidedMeditationsPage() {
  const [generatedVideo, setGeneratedVideo] = useState<{ [key: string]: string | null }>({});
  const [loadingStates, setLoadingStates] = useState<{ [key: string]: boolean }>({});
  const [error, setError] = useState<string | null>(null);

  const meditationThemes = [
    {
      id: "forest",
      title: "Enchanted Forest",
      description: "A majestic dragon soaring over a mystical forest at dawn.",
      prompt: "A majestic dragon soaring over a mystical forest at dawn.",
    },
    {
      id: "beach",
      title: "Calm Beach",
      description: "Gentle waves lapping on a serene, sun-kissed beach.",
      prompt: "A cinematic shot of gentle turquoise waves lapping on a serene, sun-kissed beach with fine white sand. The sun is low on the horizon, casting a warm, golden glow.",
    },
    {
      id: "galaxy",
      title: "Cosmic Journey",
      description: "Drifting peacefully through a vibrant, star-filled galaxy.",
      prompt: "A slow journey drifting through a vibrant, colorful nebula in a distant galaxy. Stars of blue, purple, and gold twinkle in the distance.",
    },
  ];

  const handleGenerateVideo = async (themeId: string, prompt: string) => {
    setLoadingStates((prev) => ({ ...prev, [themeId]: true }));
    setError(null);
    setGeneratedVideo((prev) => ({ ...prev, [themeId]: null }));

    try {
      const result = await generateMeditationVideo(prompt);
      if (result) {
        setGeneratedVideo((prev) => ({ ...prev, [themeId]: result }));
      } else {
        throw new Error("Video generation failed to return a result.");
      }
    } catch (err) {
      console.error("Error generating video:", err);
      setError("Sorry, we couldn't create the meditation video right now. Please try again later.");
    } finally {
      setLoadingStates((prev) => ({ ...prev, [themeId]: false }));
    }
  };

  return (
    <main className="p-4 sm:p-6 md:p-8">
      <div className="max-w-4xl mx-auto">
        <header className="mb-8">
          <h1 className="font-headline text-3xl md:text-4xl font-bold text-foreground">
            AI Generated Meditations
          </h1>
          <p className="text-muted-foreground mt-2 text-lg">
            Create a unique visual meditation experience. Select a theme below to generate a video.
          </p>
        </header>
        
        {error && (
            <Alert variant="destructive" className="mb-6">
                <AlertTitle>Generation Failed</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
            </Alert>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {meditationThemes.map((theme) => (
            <Card key={theme.id} className="flex flex-col">
              <CardHeader>
                <CardTitle className="font-headline text-xl">{theme.title}</CardTitle>
                <CardDescription className="pt-1 h-10">{theme.description}</CardDescription>
              </CardHeader>
              <CardContent className="flex-1 flex items-center justify-center">
                {loadingStates[theme.id] ? (
                  <div className="w-full aspect-video bg-muted rounded-lg flex flex-col items-center justify-center">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                    <p className="mt-4 text-muted-foreground">Generating your meditation...</p>
                  </div>
                ) : generatedVideo[theme.id] ? (
                  <div className="aspect-video w-full rounded-lg overflow-hidden">
                    <video
                      src={generatedVideo[theme.id]!}
                      controls
                      autoPlay
                      muted
                      loop
                      className="w-full h-full object-cover"
                    />
                  </div>
                ) : (
                  <div className="w-full aspect-video bg-muted rounded-lg flex items-center justify-center">
                     <p className="text-muted-foreground">Click below to generate</p>
                  </div>
                )}
              </CardContent>
              <CardFooter>
                 <Button 
                    onClick={() => handleGenerateVideo(theme.id, theme.prompt)} 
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
                        <Wand2 className="mr-2 h-4 w-4" />
                        {generatedVideo[theme.id] ? "Regenerate" : "Generate Video"}
                      </>
                    )}
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      </div>
    </main>
  );
}
