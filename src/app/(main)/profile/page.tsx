"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  User,
  Bell,
  Shield,
  LogIn,
  Phone,
  Loader2,
  Languages,
} from "lucide-react";
import { useAuth, useUser, useFirestore, useStorage } from "@/firebase";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { doc, setDoc } from "firebase/firestore";
import { updateProfile } from "firebase/auth";
import { useToast } from "@/hooks/use-toast";
import { useEffect, useRef, useState } from "react";
import { useDoc } from "@/firebase/firestore/use-doc";
import { useMemoFirebase } from "@/hooks/use-memo-firebase";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import Image from "next/image";

const profileFormSchema = z.object({
  name: z
    .string()
    .min(2, { message: "Name must be at least 2 characters." })
    .max(50, { message: "Name is too long." }),
  birthday: z.string().optional(),
  phoneNumber: z.string().optional(),
  language: z.string().optional(),
});

export default function ProfilePage() {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  
  const profileAvatar = PlaceHolderImages.find(p => p.id === 'profile-avatar');

  const userProfileRef = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return doc(firestore, "users", user.uid, "user_profile", user.uid);
  }, [firestore, user]);

  const { data: userProfile, isLoading: isLoadingProfile } = useDoc<{ name: string, birthday: string, phoneNumber: string, profilePictureUrl?: string, lastDetectedMood?: string, language?: string }>(userProfileRef);

  const form = useForm<z.infer<typeof profileFormSchema>>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: {
      name: "",
      birthday: "",
      phoneNumber: "",
      language: "en",
    },
  });

  useEffect(() => {
    if (userProfile) {
      form.reset({
        name: userProfile.name || user?.displayName || "",
        birthday: userProfile.birthday || "",
        phoneNumber: userProfile.phoneNumber || user?.phoneNumber || "",
        language: userProfile.language || "en",
      });
    } else if(user) {
        form.reset({
          name: user.displayName || "",
          birthday: "",
          phoneNumber: user.phoneNumber || "",
          language: "en",
        });
    }
  }, [userProfile, user, form]);

  async function onSubmit(values: z.infer<typeof profileFormSchema>) {
    if (!user || !firestore) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "You must be logged in to update your profile.",
      });
      return;
    }

    try {
      const userDocRef = doc(firestore, "users", user.uid, "user_profile", user.uid);
      await setDoc(
        userDocRef,
        {
          id: user.uid,
          name: values.name,
          birthday: values.birthday || null,
          phoneNumber: values.phoneNumber || null,
          email: user.email,
          userName: values.name,
          profilePictureUrl: userProfile?.profilePictureUrl || profileAvatar?.imageUrl,
          lastDetectedMood: userProfile?.lastDetectedMood || null,
          language: values.language,
        },
        { merge: true }
      );

      if(user.displayName !== values.name || user.photoURL !== (userProfile?.profilePictureUrl || profileAvatar?.imageUrl)) {
        await updateProfile(user, { displayName: values.name, photoURL: userProfile?.profilePictureUrl || profileAvatar?.imageUrl });
      }

      toast({
        title: "Profile Updated",
        description: "Your information has been saved successfully.",
      });
    } catch (error) {
      console.error("Error updating profile:", error);
      toast({
        variant: "destructive",
        title: "Uh oh! Something went wrong.",
        description: "Could not update your profile. Please try again.",
      });
    }
  }
  
  const { isSubmitting } = form.formState;

  return (
    <main className="p-4 sm:p-6 md:p-8">
      <div className="max-w-4xl mx-auto">
        <header className="mb-8">
          <h1 className="font-headline text-3xl md:text-4xl font-bold text-foreground">
            Profile & Settings
          </h1>
          <p className="text-muted-foreground mt-2 text-lg">
            Manage your account and customize your Serenify experience.
          </p>
        </header>

        <div className="space-y-8">
          <Card>
            <CardHeader>
              <CardTitle className="font-headline flex items-center gap-2">
                <User /> Personal Information
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-6 mb-6">
                <div className="relative group">
                   <Avatar className="w-20 h-20 text-3xl">
                    <AvatarImage
                      src={userProfile?.profilePictureUrl ?? profileAvatar?.imageUrl}
                      alt={user?.displayName || "User avatar"}
                    />
                    <AvatarFallback>
                      <User />
                    </AvatarFallback>
                  </Avatar>
                </div>
                <div>
                  <p className="text-xl font-semibold">{userProfile?.name || user?.displayName || 'Anonymous User'}</p>
                  <p className="text-sm text-muted-foreground">
                    You are currently signed in as an anonymous user.
                  </p>
                  <Button asChild variant="link" className="p-0 h-auto">
                    <Link href="#">Sign in to save your progress</Link>
                  </Button>
                </div>
              </div>
              <Form {...form}>
                <form
                  onSubmit={form.handleSubmit(onSubmit)}
                  className="space-y-6"
                >
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Name</FormLabel>
                        <FormControl>
                          <Input placeholder="Your Name" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="birthday"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Birthday</FormLabel>
                        <FormControl>
                          <Input type="text" placeholder="e.g., January 1, 1990" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                   <FormField
                    control={form.control}
                    name="phoneNumber"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="flex items-center gap-2">
                          <Phone className="w-4 h-4" /> Phone Number
                        </FormLabel>
                        <FormControl>
                          <Input type="tel" placeholder="Your Phone Number" {...field} />
                        </FormControl>
                        <FormDescription>
                          Used for progress notifications.
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                   <FormField
                    control={form.control}
                    name="language"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="flex items-center gap-2">
                          <Languages className="w-4 h-4" /> Language
                        </FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select a language" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="en">English</SelectItem>
                            <SelectItem value="es">Español</SelectItem>
                            <SelectItem value="fr">Français</SelectItem>
                            <SelectItem value="de">Deutsch</SelectItem>
                            <SelectItem value="ja">日本語</SelectItem>
                            <SelectItem value="hi">हिन्दी</SelectItem>
                            <SelectItem value="mr">मराठी</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormDescription>
                          Choose your preferred language for the app interface.
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <Button type="submit" disabled={isSubmitting || isLoadingProfile}>
                    {isSubmitting ? <><Loader2 className="mr-2 h-4 w-4 animate-spin"/>Saving...</> : "Save Changes"}
                    </Button>
                </form>
              </Form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="font-headline flex items-center gap-2">
                <Bell /> Notification Settings
              </CardTitle>
              <CardDescription>
                Control how and when we remind you to be mindful.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between p-4 rounded-lg bg-background border">
                <Label
                  htmlFor="mood-reminders"
                  className="flex-1 text-base"
                >
                  Mood Check-in Reminders
                </Label>
                <Switch id="mood-reminders" defaultChecked />
              </div>
              <div className="flex items-center justify-between p-4 rounded-lg bg-background border">
                <Label htmlFor="session-prompts" className="flex-1 text-base">
                  Session Prompts
                </Label>
                <Switch id="session-prompts" defaultChecked />
              </div>
              <div className="flex items-center justify-between p-4 rounded-lg bg-background border">
                <Label htmlFor="achievements" className="flex-1 text-base">
                  Achievement Notifications
                </Label>
                <Switch id="achievements" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="font-headline flex items-center gap-2">
                <Shield /> Account Actions
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Button asChild className="w-full justify-start gap-2">
                <Link href="#">
                  <LogIn className="w-4 h-4" /> Sign In or Create Account
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </main>
  );
}
