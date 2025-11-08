import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, Star, Zap } from "lucide-react";
import { MoodTrendsChart } from "./mood-trends-chart";
import { SessionStatsChart } from "./session-stats-chart";


const achievements = [
  { icon: CheckCircle2, text: "First Session Completed", achieved: true },
  { icon: Star, text: "7-Day Streak", achieved: true },
  { icon: Zap, text: "10 Moods Logged", achieved: true },
  { icon: CheckCircle2, text: "Mindful Master", achieved: false },
  { icon: Star, text: "30-Day Streak", achieved: false },
  { icon: Zap, text: "50 Moods Logged", achieved: false },
];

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
              <CardDescription>Your mood fluctuations over the last 30 days.</CardDescription>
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
              <CardDescription>Types of relaxation techniques you've used.</CardDescription>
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
              <CardDescription>Milestones you've reached on your journey.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-4">
                {achievements.map((ach, index) => {
                  const Icon = ach.icon;
                  return (
                    <Badge
                      key={index}
                      variant={ach.achieved ? "default" : "secondary"}
                      className="text-base p-2 border-2"
                    >
                      <Icon className="mr-2 h-5 w-5" />
                      {ach.text}
                    </Badge>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </main>
  );
}
