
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
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { Slider } from "@/components/ui/slider";
import { Loader2, Wand2, Lightbulb, Activity, AlertTriangle } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { useUser, useFirestore, addDocumentNonBlocking } from "@/firebase";
import { collection, doc } from "firebase/firestore";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

const formSchema = z.object({
  text: z.string().min(10, {
    message: "Please tell us a bit more about how you're feeling.",
  }),
  intensity: z.array(z.number()).min(1).max(1),
});

const downMoods = ["sad", "anxious", "stressed", "overwhelmed", "angry", "lonely", "frustrated", "worried", "irritable"];
const upMoods = ["happy", "content", "relaxed", "calm", "joyful", "excited", "peaceful"];

const intensityLabels: { [key: number]: string } = {
  1: "Very Low",
  2: "Low",
  3: "Moderate",
  4: "High",
  5: "Very High",
};

export default function MoodTrackerPage() {
  const [analysis, setAnalysis] = useState<AnalyzeUserMoodOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { user } = useUser();
  const firestore = useFirestore();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      text: "",
      intensity: [3],
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    setAnalysis(null);
    try {
      const result = await analyzeUserMood({text: values.text});
      setAnalysis(result);

      let newIntensity = values.intensity[0];
      const moodLower = result.mood.toLowerCase();
      
      if (downMoods.some(m => moodLower.includes(m))) {
        // If user is feeling down, and they've set a low intensity, bump it up.
        if (newIntensity < 3) newIntensity = 4;
      } else if (upMoods.some(m => moodLower.includes(m))) {
        // If user is feeling good, and they've set a high intensity, bring it down.
        if (newIntensity > 3) newIntensity = 2;
      }
      
      // Update the form state, which will re-render the slider
      form.setValue("intensity", [newIntensity]);

      if (user && firestore) {
        const moodEntriesCollectionRef = collection(firestore, `users/${user.uid}/mood_entries`);
        
        const moodEntryData = {
          mood: result.mood,
          intensity: newIntensity,
          note: values.text,
          timestamp: new Date(),
          userProfileId: user.uid,
        };
        addDocumentNonBlocking(moodEntriesCollectionRef, moodEntryData);
        
        if (downMoods.some(m => moodLower.includes(m))) {
             addDocumentNonBlocking(collection(firestore, `users/${user.uid}/mood_entries`), { 
                lastDetectedMood: result.mood,
                intensity: newIntensity,
                note: values.text,
                timestamp: new Date(),
                userProfileId: user.uid,
            });
        }
      }

    } catch (error) {
      console.error("Error analyzing mood:", error);
      // Here you would typically show a toast notification
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="p-4 sm:p-6 md:p-8">
      <div className="max-w-4xl mx-auto">
        <header className="mb-8">
          <h1 className="font-headline text-3xl md:text-4xl font-bold text-foreground">
            Mood Journal
          </h1>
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
                 <FormField
                  control={form.control}
                  name="intensity"
                  render={({ field }) => (
                    <FormItem>
                       <FormLabel>Intensity: {intensityLabels[field.value[0]]} ({field.value[0]})</FormLabel>
                      <FormControl>
                        <Slider
                            min={1}
                            max={5}
                            step={1}
                            value={field.value}
                            onValueChange={field.onChange}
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
    </main>
  );
}
