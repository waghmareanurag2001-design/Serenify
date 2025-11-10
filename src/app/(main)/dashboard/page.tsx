
"use client";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ArrowRight, HeartPulse, MessageSquare, Sparkles, TrendingUp, Loader2, AlertTriangle } from "lucide-react";
import { generateDailyAffirmation } from "@/ai/flows/generate-daily-affirmation";
import { useEffect, useState } from "react";
import Image from "next/image";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useTranslation } from "@/hooks/use-translation";

function DailyAffirmation() {
  const [affirmation, setAffirmation] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const { t } = useTranslation();

  useEffect(() => {
    async function fetchAffirmation() {
      try {
        const result = await generateDailyAffirmation();
        setAffirmation(result.affirmation);
      } catch (error) {
        console.error("Error fetching daily affirmation:", error);
        setAffirmation(t('dailyAffirmation.fallback'));
      } finally {
        setLoading(false);
      }
    }
    fetchAffirmation();
  }, [t]);

  return (
      <Card className="mt-8">
          <CardHeader>
              <CardTitle className="font-headline text-2xl">{t('dailyAffirmation.title')}</CardTitle>
          </CardHeader>
          <CardContent>
              <blockquote className="text-center p-4 bg-accent/50 rounded-lg min-h-[76px] flex items-center justify-center">
                  {loading ? (
                    <Loader2 className="h-6 w-6 animate-spin text-accent-foreground/80" />
                  ) : (
                    <p className="text-xl italic text-accent-foreground/80">&quot;{affirmation}&quot;</p>
                  )}
              </blockquote>
          </CardContent>
      </Card>
  )
}

function Disclaimer() {
    const { t } = useTranslation();
    return (
        <Alert className="mt-8 bg-accent/50 border-accent/70 text-accent-foreground/80 [&>svg]:text-accent-foreground/80">
            <AlertTriangle className="h-4 w-4" />
            <AlertTitle className="font-bold">{t('disclaimer.title')}</AlertTitle>
            <AlertDescription className="text-accent-foreground/70">
                {t('disclaimer.dashboard')}
            </AlertDescription>
        </Alert>
    )
}

export default function DashboardPage() {
  const { t } = useTranslation();

  const featureCards = [
    {
      title: t('moodTracker.title'),
      description: t('dashboard.moodTrackerDescription'),
      href: "/mood-tracker",
      icon: HeartPulse,
      cta: t('dashboard.logMood'),
    },
    {
      title: t('aiCoach.title'),
      description: t('dashboard.aiCoachDescription'),
      href: "/chat",
      icon: MessageSquare,
      cta: t('dashboard.startChatting'),
    },
    {
      title: t('techniques.title'),
      description: t('dashboard.techniquesDescription'),
      href: "/techniques",
      icon: Sparkles,
      cta: t('dashboard.explore'),
    },
    {
      title: t('progress.title'),
      description: t('dashboard.viewProgressDescription'),
      href: "/progress",
      icon: TrendingUp,
      cta: t('dashboard.viewAnalytics'),
    },
  ];

  return (
    <main className="p-4 sm:p-6 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="font-headline text-3xl md:text-4xl font-bold text-foreground">
            {t('dashboard.welcome')}
          </h1>
          <p className="text-muted-foreground mt-2 text-lg">
            {t('dashboard.welcomeSubtitle')}
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {featureCards.map((feature) => {
            const Icon = feature.icon;
            return (
              <Card key={feature.title} className="flex flex-col justify-between hover:shadow-lg transition-shadow duration-300">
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
