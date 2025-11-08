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
  Camera,
  Loader2,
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
import { doc, setDoc } from "firebase/firestore";
import { updateProfile } from "firebase/auth";
import { useToast } from "@/hooks/use-toast";
import { useEffect, useRef, useState } from "react";
import { useDoc } from "@/firebase/firestore/use-doc";
import { useMemoFirebase } from "@/hooks/use-memo-firebase";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";


const profileFormSchema = z.object({
  name: z
    .string()
    .min(2, { message: "Name must be at least 2 characters." })
    .max(50, { message: "Name is too long." }),
  birthday: z.string().optional(),
  phoneNumber: z.string().optional(),
});

export default function ProfilePage() {
  const { user } = useUser();
  const firestore = useFirestore();
  const storage = useStorage();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);


  const userProfileRef = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return doc(firestore, "users", user.uid, "user_profile", user.uid);
  }, [firestore, user]);

  const { data: userProfile, isLoading: isLoadingProfile } = useDoc<{ name: string, birthday: string, phoneNumber: string, profilePictureUrl?: string }>(userProfileRef);

  const form = useForm<z.infer<typeof profileFormSchema>>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: {
      name: "",
      birthday: "",
      phoneNumber: "",
    },
  });

  useEffect(() => {
    if (userProfile) {
      form.reset({
        name: userProfile.name || user?.displayName || "",
        birthday: userProfile.birthday || "",
        phoneNumber: userProfile.phoneNumber || user?.phoneNumber || "",
      });
    } else if(user) {
        form.reset({
          name: user.displayName || "",
          birthday: "",
          phoneNumber: user.phoneNumber || "",
        });
    }
  }, [userProfile, user, form]);

  const getInitials = (name: string | null | undefined) => {
    if (!name) {
      if (user?.isAnonymous) return "A";
      return "U";
    }
    const names = name.split(" ");
    if (names.length > 1) {
      return names[0][0] + names[names.length - 1][0];
    }
    return name.substring(0, 2);
  };

  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !user || !storage) return;

    setIsUploading(true);
    
    const storageRef = ref(storage, `profile-pictures/${user.uid}`);

    try {
      await uploadBytes(storageRef, file);
      const photoURL = await getDownloadURL(storageRef);

      // Update Firebase Auth profile
      await updateProfile(user, { photoURL });

      // Update Firestore profile
      if (firestore) {
        const userDocRef = doc(firestore, "users", user.uid, "user_profile", user.uid);
        await setDoc(userDocRef, { profilePictureUrl: photoURL }, { merge: true });
      }

      toast({
        title: "Profile Picture Updated",
        description: "Your new picture has been saved.",
      });
    } catch (error) {
      console.error("Error uploading profile picture:", error);
      toast({
        variant: "destructive",
        title: "Upload Failed",
        description: "Could not upload your profile picture. Please try again.",
      });
    } finally {
      setIsUploading(false);
    }
  };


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
        },
        { merge: true }
      );

      if(user.displayName !== values.name) {
        await updateProfile(user, { displayName: values.name });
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
                      src={user?.photoURL ?? userProfile?.profilePictureUrl ?? undefined}
                      alt="User avatar"
                    />
                    <AvatarFallback>{getInitials(user?.displayName)}</AvatarFallback>
                  </Avatar>
                  <button onClick={handleAvatarClick} disabled={isUploading} className="absolute inset-0 bg-black/40 flex items-center justify-center rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                    {isUploading ? <Loader2 className="h-6 w-6 animate-spin text-white" /> : <Camera className="w-6 h-6 text-white" />}
                  </button>
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    className="hidden"
                    accept="image/png, image/jpeg"
                  />
                </div>
                <div>
                  <p className="text-xl font-semibold">{user?.displayName || 'Anonymous User'}</p>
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
                  <Button type="submit" disabled={isSubmitting || isLoadingProfile}>
                    {isSubmitting ? "Saving..." : "Save Changes"}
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
