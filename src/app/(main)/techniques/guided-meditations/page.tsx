"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const meditationVideos = [
  {
    title: "10-Minute Meditation for Beginners",
    description: "A perfect introduction to mindfulness meditation. Clear your mind and find your center.",
    videoId: "o-6f5-W4GlM",
  },
  {
    title: "Guided Meditation for Anxiety & Stress",
    description: "Let go of worries and release tension with this calming 20-minute session.",
    videoId: "inpok4MKVLM",
  },
  {
    title: "Morning Meditation for a Positive Day",
    description: "Start your day with intention and positivity. A short and energizing 5-minute meditation.",
    videoId: "z6X5oEIg6Ak",
  },
  {
    title: "Deep Sleep Guided Meditation",
    description: "Drift into a peaceful and restorative sleep with this gentle guided session.",
    videoId: "1Y2c1z81Egw",
  },
  {
    title: "5-Minute Meditation You Can Do Anywhere",
    description: "A quick and effective meditation to recenter yourself during a busy day.",
    videoId: "iN6g2mr0p3Q",
  },
  {
    title: "Gratitude Meditation",
    description: "Cultivate a sense of gratitude and appreciation with this heartfelt guided meditation.",
    videoId: "21j_OC9-Q84",
  },
  {
    title: "Meditation for Focus and Concentration",
    description: "Enhance your mental clarity and focus with this guided session.",
    videoId: "Z_T83y4g1pI",
  },
  {
    title: "Mindful Walking Meditation",
    description: "Connect with your body and surroundings with this guided walking meditation.",
    videoId: "Qd_a_f2h7_E",
  },
];

export default function GuidedMeditationsPage() {
  return (
    <main className="p-4 sm:p-6 md:p-8">
      <div className="max-w-4xl mx-auto">
        <header className="mb-8">
          <h1 className="font-headline text-3xl md:text-4xl font-bold text-foreground">
            Guided Meditations
          </h1>
          <p className="text-muted-foreground mt-2 text-lg">
            Find a session that resonates with you and take a moment for yourself.
          </p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {meditationVideos.map((video) => (
            <Card key={video.videoId}>
              <CardHeader>
                <div className="aspect-video mb-4 rounded-lg overflow-hidden">
                  <iframe
                    src={`https://www.youtube.com/embed/${video.videoId}`}
                    title={video.title}
                    frameBorder="0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="w-full h-full"
                  ></iframe>
                </div>
                <CardTitle className="font-headline text-xl">{video.title}</CardTitle>
                <CardDescription className="pt-1">{video.description}</CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>
      </div>
    </main>
  );
}
