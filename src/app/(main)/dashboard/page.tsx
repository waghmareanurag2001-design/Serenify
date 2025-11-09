
"use client";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ArrowRight, HeartPulse, MessageSquare, Sparkles, TrendingUp, Loader2 } from "lucide-react";
import { generateDailyAffirmation } from "@/ai/flows/generate-daily-affirmation";
import { useEffect, useState } from "react";
import Image from "next/image";
import { PlaceHolderImages } from "@/lib/placeholder-images";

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
    title: "Relaxation Techniques",
    description: "Explore personalized exercises to find your calm.",
    href: "/techniques",
    icon: Sparkles,
    cta: "Explore",
  },
  {
    title: "View Progress",
    description: "See your journey and celebrate your growth.",
    href: "/progress",
    icon: TrendingUp,
    cta: "View Analytics",
  },
];


function DailyAffirmation() {
  const [affirmation, setAffirmation] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchAffirmation() {
      try {
        const result = await generateDailyAffirmation();
        setAffirmation(result.affirmation);
      } catch (error) {
        console.error("Error fetching daily affirmation:", error);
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
          </CardContent>
      </Card>
  )
}

function HeroSection() {
    const heroImage = PlaceHolderImages.find((img) => img.id === "hero-friends");
    return (
        <div className="relative rounded-lg overflow-hidden mb-8">
            <Image
                src={heroImage?.imageUrl || "https://picsum.photos/seed/1/1200/400"}
                alt={heroImage?.description || "Two friends"}
                width={1200}
                height={400}
                className="w-full h-auto max-h-[400px] object-cover"
                data-ai-hint={heroImage?.imageHint || "friends illustration"}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
            <div className="absolute bottom-0 left-0 p-8">
                <h2 className="font-headline text-3xl md:text-4xl font-bold text-white">Live stressless, we are here with you</h2>
            </div>
        </div>
    )
}

export default function DashboardPage() {
  return (
    <main className="p-4 sm:p-6 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="font-headline text-3xl md:text-4xl font-bold text-foreground">
            Welcome to serenity space
          </h1>
          <p className="text-muted-foreground mt-2 text-lg">
            Ready to find your moment of calm today?
          </p>
        </div>
        
        <HeroSection />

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
      </div>
    </main>
  );
}
