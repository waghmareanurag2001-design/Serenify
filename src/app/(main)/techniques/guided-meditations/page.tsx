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
import { useTranslation } from "@/hooks/use-translation";

export default function GuidedMeditationsPage() {
  const [generatedVideo, setGeneratedVideo] = useState<{ [key: string]: string | null }>({});
  const [loadingStates, setLoadingStates] = useState<{ [key: string]: boolean }>({});
  const [error, setError] = useState<string | null>(null);
  const { t } = useTranslation();

  const meditationThemes = [
    {
      id: "forest",
      title: t('guidedMeditations.themeForestTitle'),
      description: t('guidedMeditations.themeForestDescription'),
      prompt: "A majestic dragon soaring over a mystical forest at dawn.",
    },
    {
      id: "beach",
      title: t('guidedMeditations.themeBeachTitle'),
      description: t('guidedMeditations.themeBeachDescription'),
      prompt: "A cinematic shot of gentle turquoise waves lapping on a serene, sun-kissed beach with fine white sand. The sun is low on the horizon, casting a warm, golden glow.",
    },
    {
      id: "galaxy",
      title: t('guidedMeditations.themeGalaxyTitle'),
      description: t('guidedMeditations.themeGalaxyDescription'),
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
      setError(t('guidedMeditations.generationFailedError'));
    } finally {
      setLoadingStates((prev) => ({ ...prev, [themeId]: false }));
    }
  };

  return (
    <main className="p-4 sm:p-6 md:p-8">
      <div className="max-w-4xl mx-auto">
        <header className="mb-8">
          <h1 className="font-headline text-3xl md:text-4xl font-bold text-foreground">
            {t('guidedMeditations.pageTitle')}
          </h1>
          <p className="text-muted-foreground mt-2 text-lg">
            {t('guidedMeditations.pageSubtitle')}
          </p>
        </header>
        
        {error && (
            <Alert variant="destructive" className="mb-6">
                <AlertTitle>{t('guidedMeditations.generationFailedTitle')}</AlertTitle>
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
                    <p className="mt-4 text-muted-foreground">{t('guidedMeditations.generating')}</p>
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
                     <p className="text-muted-foreground">{t('guidedMeditations.clickToGenerate')}</p>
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
                        {t('guidedMeditations.creatingButton')}
                      </>
                    ) : (
                       <>
                        <Wand2 className="mr-2 h-4 w-4" />
                        {generatedVideo[theme.id] ? t('guidedMeditations.regenerateButton') : t('guidedMeditations.generateButton')}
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
