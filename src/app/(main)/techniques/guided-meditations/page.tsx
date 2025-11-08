"use client";

import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const meditationVideos = [
  {
    title: "5-Minute Meditation You Can Do Anywhere",
    description: "A quick and effective meditation to recenter yourself during a busy day.",
    videoId: "inpok4MKVLM",
  },
  {
    title: "Gratitude Meditation",
    description: "Cultivate a sense of gratitude and appreciation with this guided session.",
    videoId: "m23bS40641w",
  },
  {
    title: "10-Minute Meditation for Sleep",
    description: "Relax your mind and body for a restful night's sleep.",
    videoId: "aEqlQv6xxRg",
  },
  {
    title: "Guided Meditation for Positive Energy",
    description: "Fill yourself with positive energy for the day ahead.",
    videoId: "XIcCM1_94jE",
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
