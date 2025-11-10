
"use client";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ArrowRight, HeartPulse, MessageSquare, Sparkles, TrendingUp, Loader2, AlertTriangle, Leaf } from "lucide-react";
import { generateDailyAffirmation } from "@/ai/flows/generate-daily-affirmation";
import { useEffect, useState } from "react";
import Image from "next/image";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

function DailyAffirmation() {
  const [affirmation, setAffirmation] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchAffirmation() {
      setLoading(true);
      setError(null);
      try {
        const result = await generateDailyAffirmation();
        if (result && result.affirmation) {
          setAffirmation(result.affirmation);
        } else {
          throw new Error("Invalid response from AI.");
        }
      } catch (error) {
        console.error("Error fetching daily affirmation:", error);
        setError("Could not fetch an affirmation. Using a default one for now.");
        setAffirmation("Today, I will be kind to myself and embrace the calm within.");
      } finally {
        setLoading(false);
      }
    }
    fetchAffirmation();
  }, []);

  return (
      <Card className="mt-8">
          <CardHeader>
              <CardTitle className="font-headline text-2xl">Daily Affirmation</CardTitle>
          </CardHeader>
          <CardContent>
              <blockquote className="text-center p-4 bg-accent/50 rounded-lg min-h-[76px] flex items-center justify-center">
                  {loading ? (
                    <Loader2 className="h-6 w-6 animate-spin text-accent-foreground/80" />
                  ) : (
                    <p className="text-xl italic text-accent-foreground/80">&quot;{affirmation}&quot;</p>
                  )}
              </blockquote>
              {error && <p className="text-sm text-destructive text-center mt-2">{error}</p>}
          </CardContent>
      </Card>
  )
}

function Disclaimer() {
    return (
        <Alert className="mt-8 bg-accent/50 border-accent/70 text-accent-foreground/80 [&>svg]:text-accent-foreground/80">
            <AlertTriangle className="h-4 w-4" />
            <AlertTitle className="font-bold">Important Disclaimer</AlertTitle>
            <AlertDescription className="text-accent-foreground/70">
                This app is for supportive guidance and self-reflection. It is not a replacement for professional medical advice. If you are in distress, please consult a qualified healthcare specialist.
            </AlertDescription>
        </Alert>
    )
}

export default function DashboardPage() {
  const featureCards = [
    {
      title: "Mood Tracker",
      description: "Log your emotions and gain insights into your mental landscape.",
      href: "/mood-tracker",
      icon: HeartPulse,
      cta: "Log Mood",
    },
    {
      title: "AI Coach",
      description: "Chat with our AI for empathetic support and guidance.",
      href: "/chat",
      icon: MessageSquare,
      cta: "Start Chatting",
    },
    {
      title: "Techniques",
      description: "Explore personalized exercises to find your calm.",
      href: "/techniques",
      icon: Sparkles,
      cta: "Explore",
    },
    {
      title: "Progress",
      description: "See your journey and celebrate your growth.",
      href: "/progress",
      icon: TrendingUp,
      cta: "View Analytics",
    },
  ];

  return (
    <main className="p-4 sm:p-6 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8 text-center">
            <div className="flex items-center justify-center gap-4">
                <Sparkles className="w-6 h-6 text-primary/70 -rotate-12" />
                 <h1 className="font-headline text-3xl md:text-4xl font-bold text-foreground">
                    Welcome to serenity space
                </h1>
                <Sparkles className="w-6 h-6 text-primary/70 rotate-12" />
            </div>
          <p className="font-cursive text-2xl text-muted-foreground whitespace-nowrap mt-2">by Sharvari and Vedantika</p>
          <p className="text-muted-foreground mt-2 text-lg">
            Ready to find your moment of calm today?
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {featureCards.map((feature) => {
            const Icon = feature.icon;
            return (
              <Card key={feature.title} className="flex flex-col justify-between">
                <CardHeader>
                  <div className="flex items-center gap-4">
                    <div className="bg-primary/10 p-3 rounded-lg">
                      <Icon className="w-6 h-6 text-primary" />
                    </div>
                    <CardTitle className="font-headline text-xl">{feature.title}</CardTitle>
                  </div>
                  <CardDescription className="pt-2">{feature.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <Button asChild className="w-full">
                    <Link href={feature.href}>
                      {feature.cta} <ArrowRight className="ml-2 h-4 w-4" />
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
        
        <DailyAffirmation />
        <Disclaimer />
      </div>
    </main>
  );
}
