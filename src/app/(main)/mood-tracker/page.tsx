
"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  analyzeUserMood,
  AnalyzeUserMoodOutput,
} from "@/ai/flows/analyze-user-mood-from-text";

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
  FormMessage,
} from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, Wand2, Lightbulb, Activity, AlertTriangle, Sparkles } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { useUser, useFirestore, addDocumentNonBlocking } from "@/firebase";
import { collection, doc, setDoc } from "firebase/firestore";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";

const formSchema = z.object({
  text: z.string().min(10, {
    message: "Please tell us a bit more about how you're feeling.",
  }),
});

const downMoods = ["sad", "anxious", "stressed", "overwhelmed", "angry", "lonely", "frustrated", "worried", "irritable", "depressed", "hopeless", "empty", "numb", "gloomy"];
const upMoods = ["happy", "joyful", "excited", "grateful", "proud", "optimistic", "energetic", "peaceful", "calm", "relaxed", "content"];


export default function MoodTrackerPage() {
  const [analysis, setAnalysis] = useState<AnalyzeUserMoodOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      text: "",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    setAnalysis(null);
    try {
      const result = await analyzeUserMood({text: values.text});

      if (!result || result.mood === 'Analysis Unavailable') {
        toast({
            variant: "destructive",
            title: "Analysis Failed",
            description: result?.recommendation || "The AI service is currently unavailable. Please try again later.",
        });
        setAnalysis(null);
        setIsLoading(false);
        return;
      }

      setAnalysis(result);

      if (user && firestore) {
        const moodEntriesCollectionRef = collection(firestore, `users/${user.uid}/mood_entries`);
        const moodLower = result.mood.toLowerCase();
        
        let intensity = 3; // Default intensity
        if (downMoods.some(m => moodLower.includes(m))) {
          intensity = 4;
        } else if (upMoods.some(m => moodLower.includes(m))) {
          intensity = 2;
        }

        const moodEntryData = {
          mood: result.mood,
          intensity: intensity,
          note: values.text,
          timestamp: new Date(),
          userProfileId: user.uid,
        };
        addDocumentNonBlocking(moodEntriesCollectionRef, moodEntryData);
        
        if (downMoods.some(m => moodLower.includes(m))) {
             const userProfileRef = doc(firestore, `users/${user.uid}/user_profile/${user.uid}`);
             setDoc(userProfileRef, { lastDetectedMood: result.mood }, { merge: true });
        }
      }

    } catch (error) {
      console.error("Error analyzing mood:", error);
      toast({
        variant: "destructive",
        title: "Uh oh! Something went wrong.",
        description: "An unexpected error occurred while analyzing your mood. Please try again.",
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="p-4 sm:p-6 md:p-8">
      <div className="max-w-4xl mx-auto">
        <header className="mb-8 text-center">
            <div className="flex items-center justify-center gap-4">
                <Sparkles className="w-6 h-6 text-primary/70 -rotate-12" />
                 <h1 className="font-headline text-3xl md:text-4xl font-bold text-foreground">
                    Mood Journal
                </h1>
                <Sparkles className="w-6 h-6 text-primary/70 rotate-12" />
            </div>
          <p className="text-muted-foreground mt-2 text-lg">
            Let it all out. We're here to listen and help you understand your feelings.
          </p>
        </header>

         <Alert className="mb-8 bg-accent/50 border-accent/70 text-accent-foreground/80 [&>svg]:text-accent-foreground/80">
            <AlertTriangle className="h-4 w-4" />
            <AlertTitle className="font-bold">Important Disclaimer</AlertTitle>
            <AlertDescription className="text-accent-foreground/70">
                This tool is for journaling and self-reflection. It is not a substitute for professional medical advice. If you are in distress, please consult a qualified healthcare specialist.
            </AlertDescription>
        </Alert>

        <Card>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)}>
              <CardHeader>
                <CardTitle className="font-headline">How are you feeling today?</CardTitle>
                <CardDescription>
                  Describe your current emotional state, what's on your mind, or anything you'd like to share.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-8">
                <FormField
                  control={form.control}
                  name="text"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <Textarea
                          placeholder={"For example: 'I'm feeling a bit overwhelmed with work today...'"}
                          className="min-h-[150px] text-base"
                          {...field}
                          disabled={isLoading}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
              <CardFooter>
                <Button type="submit" disabled={isLoading}>
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Analyzing...
                    </>
                  ) : (
                    <>
                      <Wand2 className="mr-2 h-4 w-4" />
                      Analyze My Mood
                    </>
                  )}
                </Button>
              </CardFooter>
            </form>
          </Form>
        </Card>

        {analysis && (
          <Card className="mt-8 animate-in fade-in duration-500">
            <CardHeader>
              <CardTitle className="font-headline text-2xl">Your AI Insight</CardTitle>
              <CardDescription>
                Here's what our AI understood from your entry.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="flex items-start gap-4">
                    <div className="bg-primary/10 p-3 rounded-lg flex-shrink-0">
                        <Lightbulb className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                        <h3 className="font-headline text-lg font-semibold">Detected Mood</h3>
                        <p className="text-muted-foreground capitalize text-lg">{analysis.mood}</p>
                    </div>
                </div>
                <Separator/>
                <div className="flex items-start gap-4">
                     <div className="bg-accent/50 p-3 rounded-lg flex-shrink-0">
                        <Activity className="w-6 h-6 text-accent-foreground" />
                    </div>
                    <div>
                        <h3 className="font-headline text-lg font-semibold">Personalized Recommendation</h3>
                        <p className="text-muted-foreground text-lg">{analysis.recommendation}</p>
                    </div>
                </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
