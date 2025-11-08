import { Button } from "@/components/ui/button";
import Image from "next/image";
import Link from "next/link";
import { PlaceHolderImages } from "@/lib/placeholder-images";

export default function WelcomePage() {
  const heroImage = PlaceHolderImages.find((img) => img.id === "hero-background");

  return (
    <div className="relative min-h-screen w-full">
      {heroImage && (
        <Image
          src={heroImage.imageUrl}
          alt={heroImage.description}
          fill
          className="object-cover"
          priority
          data-ai-hint={heroImage.imageHint}
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-background/50 to-transparent" />
      <div className="relative z-10 flex min-h-screen flex-col items-center justify-center text-center text-primary-foreground p-4">
        <div className="bg-background/50 backdrop-blur-sm p-8 rounded-2xl shadow-2xl max-w-2xl text-foreground">
          <h1 className="font-headline text-5xl md:text-7xl font-bold tracking-tight">
            Serenify
          </h1>
          <p className="mt-4 text-lg md:text-xl max-w-md mx-auto text-foreground/80">
            Your AI-powered stress relief companion for a calmer, more mindful you.
          </p>
          <div className="mt-8 flex justify-center">
            <Button asChild size="lg" className="font-bold text-lg">
              <Link href="/dashboard">Get Started</Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
