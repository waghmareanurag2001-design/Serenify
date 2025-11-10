"use client"

import { TrendingUp, Loader2 } from "lucide-react"
import { CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"
import { WithId } from "@/firebase"
import { useMemo } from "react"
import { subDays, format, startOfDay } from 'date-fns';
import { useTranslation } from "@/hooks/use-translation"
import { enUS } from 'date-fns/locale/en-US';
import { hi } from 'date-fns/locale/hi';


interface MoodEntry {
  mood: string;
  intensity: number;
  timestamp: { toDate: () => Date };
}

interface MoodTrendsChartProps {
    moodEntries: WithId<MoodEntry>[] | null;
    isLoading: boolean;
}

const chartConfig = {
  mood: {
    label: "Mood Score",
    color: "hsl(var(--primary))",
  },
}

export function MoodTrendsChart({ moodEntries, isLoading }: MoodTrendsChartProps) {
  const { t, language } = useTranslation();

  const locale = useMemo(() => {
    switch (language) {
      case 'hi':
        return hi;
      case 'en':
        return enUS;
      default:
        return enUS; // Fallback to English
    }
  }, [language]);


  const chartData = useMemo(() => {
    const last30Days = Array.from({ length: 30 }, (_, i) => {
        const date = startOfDay(subDays(new Date(), i));
        return format(date, 'yyyy-MM-dd');
    }).reverse();

    const moodData = new Map<string, { totalIntensity: number; count: number }>();

    (moodEntries || []).forEach(entry => {
        const dateStr = format(startOfDay(entry.timestamp.toDate()), 'yyyy-MM-dd');
        if (moodData.has(dateStr)) {
            const current = moodData.get(dateStr)!;
            current.totalIntensity += entry.intensity;
            current.count += 1;
        } else {
            moodData.set(dateStr, { totalIntensity: entry.intensity, count: 1 });
        }
    });

    return last30Days.map(date => {
        const data = moodData.get(date);
        return {
            date: date,
            mood: data ? data.totalIntensity / data.count : null,
        }
    });
  }, [moodEntries]);


  if (isLoading) {
    return (
        <div className="flex h-full w-full items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
    )
  }

  if (!moodEntries || moodEntries.length === 0) {
    return (
        <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-center">
            <TrendingUp className="w-12 h-12 text-muted-foreground" />
            <h3 className="font-headline text-xl font-bold">{t('progress.noDataTitle')}</h3>
            <p className="text-muted-foreground">{t('progress.noDataDescription')}</p>
        </div>
    )
  }

  return (
    <ChartContainer config={chartConfig} className="h-full w-full">
      <LineChart
        accessibilityLayer
        data={chartData}
        margin={{
          top: 10,
          right: 10,
          left: 10,
          bottom: 10,
        }}
      >
        <CartesianGrid vertical={false} />
         <XAxis
          dataKey="date"
          tickLine={false}
          axisLine={false}
          tickMargin={8}
          tickFormatter={(value) => format(new Date(value), 'MMM d', { locale })}
        />
        <YAxis
          domain={[1, 5]}
          tickLine={false}
          axisLine={false}
          tickMargin={8}
          tickFormatter={(value) => t(`intensityLevels.${value}`, String(value))}
          allowDecimals={false}
        />
        <ChartTooltip
          cursor={false}
          content={<ChartTooltipContent 
            labelFormatter={(label, payload) => payload[0]?.payload.date ? format(new Date(payload[0]?.payload.date + 'T00:00:00'), 'PPPP', { locale }) : label}
            indicator="line" 
            formatter={(value) => value ? value.toFixed(1) : "N/A"}
          />}
        />
        <Line
          dataKey="mood"
          type="monotone"
          stroke="var(--color-mood)"
          strokeWidth={3}
          dot={{
            fill: "var(--color-mood)",
            r: 4,
          }}
          activeDot={{
            r: 6,
          }}
          connectNulls
        />
      </LineChart>
    </ChartContainer>
  )
}
