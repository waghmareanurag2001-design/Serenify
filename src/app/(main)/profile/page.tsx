"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { User, Bell, Shield, LogOut } from "lucide-react";
import { useAuth, useUser } from "@/firebase";
import { signOut } from "firebase/auth";
import { useRouter } from "next/navigation";

export default function ProfilePage() {
  const auth = useAuth();
  const { user } = useUser();
  const router = useRouter();

  const handleLogout = async () => {
    try {
      await signOut(auth);
      router.push("/login");
    } catch (error) {
      console.error("Error signing out: ", error);
    }
  };

  const getInitials = (name: string | null | undefined) => {
    if (!name) return "U";
    const names = name.split(' ');
    if (names.length > 1) {
      return names[0][0] + names[names.length - 1][0];
    }
    return name.substring(0, 2);
  }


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
              <CardTitle className="font-headline flex items-center gap-2"><User /> Personal Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center gap-6">
                <Avatar className="w-20 h-20">
                  <AvatarImage src={user?.photoURL ?? `https://picsum.photos/seed/${user?.uid}/200`} alt="User avatar" />
                  <AvatarFallback>{getInitials(user?.displayName)}</AvatarFallback>
                </Avatar>
                <Button variant="outline">Change Photo</Button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Name</Label>
                  <Input id="name" defaultValue={user?.displayName ?? "User"} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" type="email" defaultValue={user?.email ?? ""} disabled />
                </div>
              </div>
              <Button>Save Changes</Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="font-headline flex items-center gap-2"><Bell /> Notification Settings</CardTitle>
              <CardDescription>Control how and when we remind you to be mindful.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between p-4 rounded-lg bg-background border">
                <Label htmlFor="mood-reminders" className="flex-1 text-base">Mood Check-in Reminders</Label>
                <Switch id="mood-reminders" defaultChecked />
              </div>
              <div className="flex items-center justify-between p-4 rounded-lg bg-background border">
                <Label htmlFor="session-prompts" className="flex-1 text-base">Session Prompts</Label>
                <Switch id="session-prompts" defaultChecked />
              </div>
              <div className="flex items-center justify-between p-4 rounded-lg bg-background border">
                <Label htmlFor="achievements" className="flex-1 text-base">Achievement Notifications</Label>
                <Switch id="achievements" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="font-headline flex items-center gap-2"><Shield/> Account Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Button variant="outline" className="w-full justify-start">Change Password</Button>
              <Button variant="destructive" className="w-full justify-start gap-2" onClick={handleLogout}>
                <LogOut className="w-4 h-4" /> Log Out
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </main>
  );
}
