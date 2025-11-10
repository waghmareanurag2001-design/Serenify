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
import { BookOpen, BrainCircuit, Waves, Quote, BookHeart, PersonStanding } from "lucide-react";
import { useTranslation } from "@/hooks/use-translation";

export default function MindfulnessArticlesPage() {
  const { t } = useTranslation();

  const articles = [
    {
      id: "intro-mindfulness",
      title: t('articles.intro.title'),
      icon: BookOpen,
      content: [
        {
          heading: t('articles.intro.heading1'),
          body: t('articles.intro.body1'),
        },
        {
          heading: t('articles.intro.heading2'),
          body: t('articles.intro.body2'),
        },
      ],
    },
    {
      id: "stress-response",
      title: t('articles.stress.title'),
      icon: BrainCircuit,
      content: [
        {
          heading: t('articles.stress.heading1'),
          body: t('articles.stress.body1'),
        },
        {
          heading: t('articles.stress.heading2'),
          body: t('articles.stress.body2'),
        },
      ],
    },
    {
      id: "breathing-techniques",
      title: t('articles.breathing.title'),
      icon: Waves,
      content: [
        {
          heading: t('articles.breathing.heading1'),
          body: t('articles.breathing.body1'),
        },
        {
          heading: t('articles.breathing.heading2'),
          body: t('articles.breathing.body2'),
        },
      ],
    },
    {
      id: "positive-affirmations",
      title: t('articles.affirmations.title'),
      icon: Quote,
      content: [
        {
          heading: t('articles.affirmations.heading1'),
          body: t('articles.affirmations.body1'),
        },
        {
          heading: t('articles.affirmations.heading2'),
          body: t('articles.affirmations.body2'),
        },
      ],
    },
    {
      id: "finding-calm-story",
      title: t('articles.storyCalm.title'),
      icon: BookHeart,
      content: [
        {
          heading: t('articles.storyCalm.heading1'),
          body: t('articles.storyCalm.body1'),
        },
        {
          heading: t('articles.storyCalm.heading2'),
          body: t('articles.storyCalm.body2'),
        },
      ],
    },
    {
      id: "overcoming-anxiety-journey",
      title: t('articles.storyAnxiety.title'),
      icon: PersonStanding,
      content: [
        {
          heading: t('articles.storyAnxiety.heading1'),
          body: t('articles.storyAnxiety.body1'),
        },
        {
          heading: t('articles.storyAnxiety.heading2'),
          body: t('articles.storyAnxiety.body2'),
        },
      ],
    },
  ];


  return (
    <main className="p-4 sm:p-6 md:p-8">
      <div className="max-w-4xl mx-auto">
        <header className="mb-8">
          <h1 className="font-headline text-3xl md:text-4xl font-bold text-foreground">
            {t('articles.pageTitle')}
          </h1>
          <p className="text-muted-foreground mt-2 text-lg">
            {t('articles.pageSubtitle')}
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
