'use client';

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  CheckCircle2,
  Star,
  Zap,
  Loader2,
  TrendingUp,
  Smile,
  Meh,
  Heart,
  Frown,
  Annoyed,
  Angry,
  BrainCircuit,
  Cloudy,
  Laugh,
  type LucideIcon,
} from 'lucide-react';
import { MoodTrendsChart } from './mood-trends-chart';
import {
  useUser,
  useFirestore,
  useCollection,
  useMemoFirebase,
  WithId,
  useDoc,
} from '@/firebase';
import { collection, query, doc } from 'firebase/firestore';
import React from 'react';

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

interface MoodEntry {
  mood: string;
  intensity: number;
  timestamp: { toDate: () => Date };
}

interface UserProfile {
  lastDetectedMood?: string;
}

function EncouragementMessage({
  lastDetectedMood,
}: {
  lastDetectedMood?: string;
}) {
  if (!lastDetectedMood) {
    return null;
  }

  const messages: { [key: string]: string } = {
    sad: "It's okay to feel sad. Remember to be kind to yourself. This feeling will pass.",
    anxious:
      'Feeling anxious is tough. Take a few deep breaths. You are safe and you will get through this.',
    stressed:
      "Stress can be overwhelming. Try a short break or a quick walk. You've got this.",
    overwhelmed:
      "It's completely normal to feel overwhelmed sometimes. Break things down into smaller steps.",
    angry:
      "It's valid to feel angry. Try to channel that energy into something constructive, or simply allow yourself to feel it and let it go.",
    lonely:
      'Feeling lonely is difficult. Remember that you are not alone in feeling this way. Consider reaching out to a friend or family member.',
  };

  const message = messages[lastDetectedMood.toLowerCase()];

  if (!message) {
    return null;
  }

  return (
    <Card className="lg:col-span-2 bg-accent/50 border-accent">
      <CardHeader>
        <CardTitle className="font-headline flex items-center gap-2">
          <Heart className="text-primary" /> A Little Encouragement
        </CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-lg text-accent-foreground/90">{message}</p>
      </CardContent>
    </Card>
  );
}

function Achievements({
  moodEntries,
  isLoading,
}: {
  moodEntries: WithId<any>[];
  isLoading: boolean;
}) {
  if (isLoading) {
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

function MoodStatistics({
  moodEntries,
  isLoading,
}: {
  moodEntries: WithId<MoodEntry>[] | null;
  isLoading: boolean;
}) {
  const stats = React.useMemo(() => {
    if (!moodEntries || moodEntries.length === 0) {
      return { frequentMood: null, averageIntensity: 0 };
    }

    const moodCounts: { [key: string]: number } = {};
    let totalIntensity = 0;
    let validEntries = 0;

    moodEntries.forEach((entry) => {
      if (entry.mood && typeof entry.mood === 'string') {
        const mood = entry.mood.toLowerCase();
        moodCounts[mood] = (moodCounts[mood] || 0) + 1;
        totalIntensity += entry.intensity;
        validEntries++;
      }
    });

    const frequentMood =
      Object.keys(moodCounts).length > 0
        ? Object.keys(moodCounts).reduce((a, b) =>
            moodCounts[a] > moodCounts[b] ? a : b
          )
        : null;
    const averageIntensity =
      validEntries > 0 ? totalIntensity / validEntries : 0;

    return { frequentMood, averageIntensity };
  }, [moodEntries]);

  const MoodIcon = React.useMemo((): LucideIcon => {
    const moodMap: { [key: string]: LucideIcon } = {
      happy: Laugh,
      sad: Frown,
      anxious: Annoyed,
      stressed: Annoyed,
      angry: Angry,
      overwhelmed: BrainCircuit,
      lonely: Cloudy,
      calm: Smile,
      relaxed: Smile,
      content: Smile,
    };
    if (stats.frequentMood && moodMap[stats.frequentMood]) {
      return moodMap[stats.frequentMood];
    }
    return Smile;
  }, [stats.frequentMood]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-24">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!moodEntries || moodEntries.length === 0) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-center p-8">
        <TrendingUp className="w-12 h-12 text-muted-foreground" />
        <h3 className="font-headline text-xl font-bold">No Mood Data Yet</h3>
        <p className="text-muted-foreground">
          Log your mood to see your stats here.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div className="flex items-center gap-4 p-4 bg-background rounded-lg border">
        <div className="bg-primary/10 p-3 rounded-lg">
          <MoodIcon className="w-6 h-6 text-primary" />
        </div>
        <div>
          <p className="text-sm text-muted-foreground">Most Frequent Mood</p>
          <p className="text-xl font-bold capitalize">
            {stats.frequentMood || 'N/A'}
          </p>
        </div>
      </div>
      <div className="flex items-center gap-4 p-4 bg-background rounded-lg border">
        <div className="bg-primary/10 p-3 rounded-lg">
          <Meh className="w-6 h-6 text-primary" />
        </div>
        <div>
          <p className="text-sm text-muted-foreground">Average Intensity</p>
          <p className="text-xl font-bold">
            {stats.averageIntensity.toFixed(1)} / 5
          </p>
        </div>
      </div>
    </div>
  );
}

export default function ProgressPage() {
  const { user } = useUser();
  const firestore = useFirestore();

  const moodEntriesQuery = useMemoFirebase(() => {
    if (!user || !firestore) return null;
    return query(collection(firestore, `users/${user.uid}/mood_entries`));
  }, [user, firestore]);

  const userProfileRef = useMemoFirebase(() => {
    if (!user || !firestore) return null;
    return doc(firestore, `users/${user.uid}/user_profile/${user.uid}`);
  }, [user, firestore]);

  const { data: moodEntries, isLoading: isLoadingMoods } =
    useCollection<MoodEntry>(moodEntriesQuery);
  const { data: userProfile, isLoading: isLoadingProfile } =
    useDoc<UserProfile>(userProfileRef);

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
          <EncouragementMessage lastDetectedMood={userProfile?.lastDetectedMood} />
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="font-headline">Mood Statistics</CardTitle>
              <CardDescription>
                A quick look at your overall mood patterns.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <MoodStatistics
                moodEntries={moodEntries}
                isLoading={isLoadingMoods}
              />
            </CardContent>
          </Card>
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="font-headline">Mood Trends</CardTitle>
              <CardDescription>
                Your daily mood fluctuations over the last 30 days.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[300px] w-full">
                <MoodTrendsChart
                  moodEntries={moodEntries}
                  isLoading={isLoadingMoods}
                />
              </div>
            </CardContent>
          </Card>
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="font-headline">Achievements</CardTitle>
              <CardDescription>
                Milestones you've reached on your journey.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Achievements
                moodEntries={moodEntries || []}
                isLoading={isLoadingMoods}
              />
            </CardContent>
          </Card>
        </div>
      </div>
    </main>
  );
}
