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
import { useTranslation } from "@/hooks/use-translation";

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
  const { t, setLanguage, language } = useTranslation();
  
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
      if (userProfile.language && userProfile.language !== language) {
        setLanguage(userProfile.language);
      }
    } else if(user) {
        form.reset({
          name: user.displayName || "",
          birthday: "",
          phoneNumber: user.phoneNumber || "",
          language: language || "en",
        });
    }
  }, [userProfile, user, form, language, setLanguage]);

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
      
      const updatedProfileData = {
        id: user.uid,
        name: values.name,
        birthday: values.birthday || null,
        phoneNumber: values.phoneNumber || null,
        email: user.email,
        userName: values.name,
        profilePictureUrl: userProfile?.profilePictureUrl || profileAvatar?.imageUrl,
        lastDetectedMood: userProfile?.lastDetectedMood || null,
        language: values.language,
      };

      await setDoc(userDocRef, updatedProfileData, { merge: true });
      
      // This is the crucial part: update the language in the app state immediately.
      if(values.language) {
          setLanguage(values.language);
      }

      if(user.displayName !== values.name || user.photoURL !== (userProfile?.profilePictureUrl || profileAvatar?.imageUrl)) {
        await updateProfile(user, { displayName: values.name, photoURL: userProfile?.profilePictureUrl || profileAvatar?.imageUrl });
      }

      toast({
        title: t('profile.updateSuccessTitle'),
        description: t('profile.updateSuccessDescription'),
      });
    } catch (error) {
      console.error("Error updating profile:", error);
      toast({
        variant: "destructive",
        title: t('profile.updateErrorTitle'),
        description: t('profile.updateErrorDescription'),
      });
    }
  }
  
  const { isSubmitting } = form.formState;

  return (
    <main className="p-4 sm:p-6 md:p-8">
      <div className="max-w-4xl mx-auto">
        <header className="mb-8">
          <h1 className="font-headline text-3xl md:text-4xl font-bold text-foreground">
            {t('profile.pageTitle')}
          </h1>
          <p className="text-muted-foreground mt-2 text-lg">
            {t('profile.pageSubtitle')}
          </p>
        </header>

        <div className="space-y-8">
          <Card>
            <CardHeader>
              <CardTitle className="font-headline flex items-center gap-2">
                <User /> {t('profile.personalInfoTitle')}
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
                  <p className="text-xl font-semibold">{userProfile?.name || user?.displayName || t('profile.anonymousUser')}</p>
                  <p className="text-sm text-muted-foreground">
                    {t('profile.anonymousMessage')}
                  </p>
                  <Button asChild variant="link" className="p-0 h-auto">
                    <Link href="#">{t('profile.signInToSave')}</Link>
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
                        <FormLabel>{t('profile.nameLabel')}</FormLabel>
                        <FormControl>
                          <Input placeholder={t('profile.namePlaceholder')} {...field} />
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
                        <FormLabel>{t('profile.birthdayLabel')}</FormLabel>
                        <FormControl>
                          <Input type="text" placeholder={t('profile.birthdayPlaceholder')} {...field} />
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
                          <Phone className="w-4 h-4" /> {t('profile.phoneLabel')}
                        </FormLabel>
                        <FormControl>
                          <Input type="tel" placeholder={t('profile.phonePlaceholder')} {...field} />
                        </FormControl>
                        <FormDescription>
                          {t('profile.phoneDescription')}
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
                          <Languages className="w-4 h-4" /> {t('profile.languageLabel')}
                        </FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder={t('profile.languagePlaceholder')} />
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
                          {t('profile.languageDescription')}
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <Button type="submit" disabled={isSubmitting || isLoadingProfile}>
                    {isSubmitting ? <><Loader2 className="mr-2 h-4 w-4 animate-spin"/>{t('profile.savingButton')}</> : t('profile.saveButton')}
                    </Button>
                </form>
              </Form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="font-headline flex items-center gap-2">
                <Bell /> {t('profile.notificationsTitle')}
              </CardTitle>
              <CardDescription>
                {t('profile.notificationsDescription')}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between p-4 rounded-lg bg-background border">
                <Label
                  htmlFor="mood-reminders"
                  className="flex-1 text-base"
                >
                  {t('profile.moodReminders')}
                </Label>
                <Switch id="mood-reminders" defaultChecked />
              </div>
              <div className="flex items-center justify-between p-4 rounded-lg bg-background border">
                <Label htmlFor="session-prompts" className="flex-1 text-base">
                 {t('profile.sessionPrompts')}
                </Label>
                <Switch id="session-prompts" defaultChecked />
              </div>
              <div className="flex items-center justify-between p-4 rounded-lg bg-background border">
                <Label htmlFor="achievements" className="flex-1 text-base">
                  {t('profile.achievementNotifications')}
                </Label>
                <Switch id="achievements" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="font-headline flex items-center gap-2">
                <Shield /> {t('profile.accountActionsTitle')}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Button asChild className="w-full justify-start gap-2">
                <Link href="#">
                  <LogIn className="w-4 h-4" /> {t('profile.signInOrCreate')}
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </main>
  );
}
