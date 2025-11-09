'use client';

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CheckCircle2, Star, Zap, Loader2 } from 'lucide-react';
import { MoodTrendsChart } from './mood-trends-chart';
import { SessionStatsChart } from './session-stats-chart';
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query } from 'firebase/firestore';

// Define the structure for an achievement
interface Achievement {
  icon: React.ElementType;
  text: string;
  isAchieved: (data: any) => boolean;
  id: string;
}

// Define all possible achievements in the app
const allAchievements: Achievement[] = [
  {
    id: 'first-mood',
    icon: CheckCircle2,
    text: 'First Mood Logged',
    isAchieved: ({ moodEntries }) => moodEntries.length >= 1,
  },
  {
    id: 'ten-moods',
    icon: Zap,
    text: '10 Moods Logged',
    isAchieved: ({ moodEntries }) => moodEntries.length >= 10,
  },
  {
    id: 'fifty-moods',
    icon: Zap,
    text: '50 Moods Logged',
    isAchieved: ({ moodEntries }) => moodEntries.length >= 50,
  },
  {
    id: 'first-session',
    icon: CheckCircle2,
    text: 'First Session Completed',
    isAchieved: () => false, // Placeholder for future implementation
  },
  {
    id: 'seven-day-streak',
    icon: Star,
    text: '7-Day Streak',
    isAchieved: () => false, // Placeholder for future implementation
  },
  {
    id: 'thirty-day-streak',
    icon: Star,
    text: '30-Day Streak',
    isAchieved: () => false, // Placeholder for future implementation
  },
];

function Achievements() {
  const { user } = useUser();
  const firestore = useFirestore();

  const moodEntriesQuery = useMemoFirebase(() => {
    if (!user || !firestore) return null;
    return query(collection(firestore, `users/${user.uid}/mood_entries`));
  }, [user, firestore]);

  const { data: moodEntries, isLoading: isLoadingMoods } = useCollection(moodEntriesQuery);

  if (isLoadingMoods) {
    return (
      <div className="flex items-center justify-center h-24">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  const achievementData = {
    moodEntries: moodEntries || [],
  };

  return (
    <div className="flex flex-wrap gap-4">
      {allAchievements.map((ach) => {
        const Icon = ach.icon;
        const achieved = ach.isAchieved(achievementData);
        return (
          <Badge
            key={ach.id}
            variant={achieved ? 'default' : 'secondary'}
            className="text-base p-2 border-2"
          >
            <Icon className="mr-2 h-5 w-5" />
            {ach.text}
          </Badge>
        );
      })}
    </div>
  );
}


export default function ProgressPage() {
  return (
    <main className="p-4 sm:p-6 md:p-8">
      <div className="max-w-7xl mx-auto">
        <header className="mb-8">
          <h1 className="font-headline text-3xl md:text-4xl font-bold text-foreground">
            Your Progress
          </h1>
          <p className="text-muted-foreground mt-2 text-lg">
            Celebrate your journey and gain insights into your well-being.
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="font-headline">Mood Trends</CardTitle>
              <CardDescription>
                Your mood fluctuations over the last 30 days.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[300px] w-full">
                <MoodTrendsChart />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="font-headline">Session Statistics</CardTitle>
              <CardDescription>
                Types of relaxation techniques you've used.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[300px] w-full">
                <SessionStatsChart />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="font-headline">Achievements</CardTitle>
              <CardDescription>
                Milestones you've reached on your journey.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Achievements />
            </CardContent>
          </Card>
        </div>
      </div>
    </main>
  );
}
