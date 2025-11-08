
"use client";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ArrowRight, HeartPulse, MessageSquare, Sparkles, TrendingUp } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useState, useEffect } from 'react';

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


export default function DashboardPage() {
  const [greeting, setGreeting] = useState("Hello");

  useEffect(() => {
    const currentHour = new Date().getHours();
    if (currentHour < 12) {
      setGreeting("Good Morning");
    } else if (currentHour < 18) {
      setGreeting("Good Afternoon");
    } else {
      setGreeting("Good Evening");
    }
  }, []);
  

  return (
    <main className="p-4 sm:p-6 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="font-headline text-3xl md:text-4xl font-bold text-foreground">
            {greeting}, Friend
          </h1>
          <p className="text-muted-foreground mt-2 text-lg">
            Ready to find your moment of calm today?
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
        
        <Card className="mt-8">
            <CardHeader>
                <CardTitle className="font-headline text-2xl">Daily Affirmation</CardTitle>
            </CardHeader>
            <CardContent>
                <blockquote className="text-center p-4 bg-accent/50 rounded-lg">
                    <p className="text-xl italic text-accent-foreground/80">&quot;Today, I will be kind to myself and embrace the calm within.&quot;</p>
                </blockquote>
            </CardContent>
        </Card>
      </div>
    </main>
  );
}
