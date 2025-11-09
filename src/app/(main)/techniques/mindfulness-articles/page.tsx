"use client";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { BookOpen, BrainCircuit, Waves } from "lucide-react";

const articles = [
  {
    id: "intro-mindfulness",
    title: "An Introduction to Mindfulness",
    icon: BookOpen,
    content: [
      {
        heading: "What is Mindfulness?",
        body: "Mindfulness is the basic human ability to be fully present, aware of where we are and what we’re doing, and not overly reactive or overwhelmed by what’s going on around us. While mindfulness is something we all naturally possess, it’s more readily available to us when we practice on a regular basis.",
      },
      {
        heading: "The Benefits of Practice",
        body: "Practicing mindfulness can bring improvements in both physical and psychological symptoms as well as positive changes in health, attitudes, and behaviors. It has been shown to reduce stress, improve focus, and increase one's sense of well-being.",
      },
    ],
  },
  {
    id: "stress-response",
    title: "Understanding the Stress Response",
    icon: BrainCircuit,
    content: [
      {
        heading: "Fight, Flight, or Freeze",
        body: "The stress response is your body’s natural reaction to a perceived threat. When you feel threatened, your nervous system responds by releasing a flood of stress hormones, including adrenaline and cortisol, which rouse the body for emergency action. This is known as the 'fight-or-flight' or mobilization stress response.",
      },
      {
        heading: "Chronic Stress",
        body: "While the stress response is a survival mechanism, when it's constantly activated over a long period due to non-life-threatening stressors (like work pressure or relationship problems), it can take a serious toll on your health. Chronic stress can lead to a host of issues, including anxiety, depression, digestive problems, and heart disease.",
      },
    ],
  },
  {
    id: "breathing-techniques",
    title: "Simple Breathing Techniques",
    icon: Waves,
    content: [
      {
        heading: "Box Breathing",
        body: "A simple yet powerful technique to calm your nervous system. Inhale for a count of four, hold your breath for a count of four, exhale for a count of four, and then hold your breath again for a count of four. Repeat this cycle for several minutes.",
      },
      {
        heading: "4-7-8 Breathing",
        body: "This technique, also known as the 'relaxing breath,' involves inhaling for 4 seconds, holding the breath for 7 seconds, and exhaling for 8 seconds. This pattern can help reduce anxiety and help you fall asleep.",
      },
    ],
  },
];

export default function MindfulnessArticlesPage() {
  return (
    <main className="p-4 sm:p-6 md:p-8">
      <div className="max-w-4xl mx-auto">
        <header className="mb-8">
          <h1 className="font-headline text-3xl md:text-4xl font-bold text-foreground">
            Mindfulness Articles
          </h1>
          <p className="text-muted-foreground mt-2 text-lg">
            Deepen your understanding of mindfulness and stress management.
          </p>
        </header>

        <div className="space-y-6">
          {articles.map((article) => {
            const Icon = article.icon;
            return (
              <Card key={article.id}>
                <CardHeader>
                  <div className="flex items-center gap-4">
                     <div className="bg-primary/10 p-3 rounded-lg">
                      <Icon className="w-6 h-6 text-primary" />
                    </div>
                    <CardTitle className="font-headline text-2xl">{article.title}</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <Accordion type="single" collapsible className="w-full">
                    {article.content.map((section, index) => (
                      <AccordionItem key={index} value={`item-${index}`}>
                        <AccordionTrigger className="text-lg font-semibold">{section.heading}</AccordionTrigger>
                        <AccordionContent className="text-base text-muted-foreground leading-relaxed">
                          {section.body}
                        </AccordionContent>
                      </AccordionItem>
                    ))}
                  </Accordion>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </main>
  );
}
