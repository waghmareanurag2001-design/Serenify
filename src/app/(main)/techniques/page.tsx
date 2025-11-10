"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  curatePersonalizedRelaxationTechniques,
  CuratePersonalizedRelaxationTechniquesOutput,
} from "@/ai/flows/curate-personalized-relaxation-techniques";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Loader2, Wand2, List, Music, BookOpen } from "lucide-react";
import Image from "next/image";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { Separator } from "@/components/ui/separator";
import Link from "next/link";
import { useTranslation } from "@/hooks/use-translation";

const formSchema = z.object({
  emotionalState: z.string().min(3, "Please describe your emotional state."),
  userPreferences: z.string().optional(),
});

export default function TechniquesPage() {
  const [techniques, setTechniques] = useState<CuratePersonalizedRelaxationTechniquesOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { t } = useTranslation();

  const libraryItems = [
    {
      title: t('techniques.articlesTitle'),
      description: t('techniques.articlesDescription'),
      image: PlaceHolderImages.find((img) => img.id === "articles-card"),
      href: "/techniques/mindfulness-articles",
    },
    {
      title: t('techniques.soundscapesTitle'),
      description: t('techniques.soundscapesDescription'),
      image: PlaceHolderImages.find((img) => img.id === "sounds-card"),
      href: "/techniques/relaxation-soundscapes",
    },
     {
      title: t('techniques.meditationsTitle'),
      description: t('techniques.meditationsDescription'),
      image: PlaceHolderImages.find((img) => img.id === "meditation-card"),
      href: "/techniques/guided-meditations",
    },
  ];

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      emotionalState: "",
      userPreferences: "",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    setTechniques(null);
    try {
      const result = await curatePersonalizedRelaxationTechniques(values);
      setTechniques(result);
    } catch (error) {
      console.error("Error curating techniques:", error);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="p-4 sm:p-6 md:p-8">
      <div className="max-w-4xl mx-auto">
        <header className="mb-8">
          <h1 className="font-headline text-3xl md:text-4xl font-bold text-foreground">
            {t('techniques.pageTitle')}
          </h1>
          <p className="text-muted-foreground mt-2 text-lg">
            {t('techniques.pageSubtitle')}
          </p>
        </header>

        <Card>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)}>
              <CardHeader>
                <CardTitle className="font-headline">{t('techniques.curateTitle')}</CardTitle>
                <CardDescription>
                  {t('techniques.curateDescription')}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <FormField
                  control={form.control}
                  name="emotionalState"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('techniques.emotionalStateLabel')}</FormLabel>
                      <FormControl>
                        <Input placeholder={t('techniques.emotionalStatePlaceholder')} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="userPreferences"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('techniques.preferencesLabel')}</FormLabel>
                      <FormControl>
                        <Input placeholder={t('techniques.preferencesPlaceholder')} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
              <CardFooter>
                <Button type="submit" disabled={isLoading}>
                  {isLoading ? (
                    <><Loader2 className="mr-2 h-4 w-4 animate-spin" />{t('techniques.findingButton')}</>
                  ) : (
                    <><Wand2 className="mr-2 h-4 w-4" />{t('techniques.curateButton')}</>
                  )}
                </Button>
              </CardFooter>
            </form>
          </Form>
        </Card>

        {techniques && techniques.techniques.length > 0 && (
          <Card className="mt-8 animate-in fade-in duration-500">
            <CardHeader>
              <CardTitle className="font-headline text-2xl">{t('techniques.personalizedTitle')}</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-4">
                {techniques.techniques.map((tech, index) => (
                  <li key={index} className="flex items-start gap-4 p-4 bg-background rounded-lg border">
                    <div className="bg-primary/10 p-2 rounded-full">
                       <List className="w-5 h-5 text-primary" />
                    </div>
                    <span className="flex-1 text-lg text-foreground/90">{tech}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        )}

        <Separator className="my-12" />

        <section>
          <header className="mb-8">
            <h2 className="font-headline text-3xl font-bold text-foreground">
              {t('techniques.libraryTitle')}
            </h2>
            <p className="text-muted-foreground mt-2 text-lg">
              {t('techniques.librarySubtitle')}
            </p>
          </header>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {libraryItems.map((item) => (
              <Card key={item.title} className="overflow-hidden hover:shadow-xl transition-shadow duration-300 group">
                {item.image && (
                  <div className="aspect-video overflow-hidden">
                    <Image
                      src={item.image.imageUrl}
                      alt={item.image.description}
                      width={600}
                      height={400}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      data-ai-hint={item.image.imageHint}
                    />
                  </div>
                )}
                <CardHeader>
                  <CardTitle className="font-headline">{item.title}</CardTitle>
                  <CardDescription className="pt-1">{item.description}</CardDescription>
                </CardHeader>
                <CardFooter>
                    <Button asChild variant="secondary" className="w-full">
                      <Link href={item.href || "#"}>{item.href !== "#" ? t('techniques.browseButton') : t('techniques.comingSoonButton')}</Link>
                    </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
