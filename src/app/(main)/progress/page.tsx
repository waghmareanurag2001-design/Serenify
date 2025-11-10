
'use client';

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import {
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
import { useTranslation } from '@/hooks/use-translation';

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
  const { t } = useTranslation();
  if (!lastDetectedMood) {
    return null;
  }

  const messageKey = `encouragement.${lastDetectedMood.toLowerCase()}`;
  const message = t(messageKey);

  // If there's no specific message, don't render anything
  if (!message || message === messageKey) {
    return null;
  }

  return (
    <Card className="lg:col-span-2 bg-accent/50 border-accent">
      <CardHeader>
        <CardTitle className="font-headline flex items-center gap-2">
          <Heart className="text-primary" /> {t('progress.encouragementTitle')}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-lg text-accent-foreground/90">{message}</p>
      </CardContent>
    </Card>
  );
}

function MoodStatistics({
  moodEntries,
  isLoading,
}: {
  moodEntries: WithId<MoodEntry>[] | null;
  isLoading: boolean;
}) {
  const { t } = useTranslation();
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
        <h3 className="font-headline text-xl font-bold">{t('progress.noDataTitle')}</h3>
        <p className="text-muted-foreground">
          {t('progress.noDataDescription')}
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
          <p className="text-sm text-muted-foreground">{t('progress.frequentMood')}</p>
          <p className="text-xl font-bold capitalize">
            {stats.frequentMood ? t(`moods.${stats.frequentMood}`, stats.frequentMood) : 'N/A'}
          </p>
        </div>
      </div>
      <div className="flex items-center gap-4 p-4 bg-background rounded-lg border">
        <div className="bg-primary/10 p-3 rounded-lg">
          <Meh className="w-6 h-6 text-primary" />
        </div>
        <div>
          <p className="text-sm text-muted-foreground">{t('progress.averageIntensity')}</p>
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
  const { t } = useTranslation();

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
            {t('progress.pageTitle')}
          </h1>
          <p className="text-muted-foreground mt-2 text-lg">
            {t('progress.pageSubtitle')}
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <EncouragementMessage lastDetectedMood={userProfile?.lastDetectedMood} />
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="font-headline">{t('progress.moodStatsTitle')}</CardTitle>
              <CardDescription>
                {t('progress.moodStatsDescription')}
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
              <CardTitle className="font-headline">{t('progress.moodTrendsTitle')}</CardTitle>
              <CardDescription>
                {t('progress.moodTrendsDescription')}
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
        </div>
      </div>
    </main>
  );
}
