"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { User, Bell, Shield, LogIn, Calendar as CalendarIcon } from "lucide-react";
import { useAuth, useUser } from "@/firebase";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { Calendar } from "@/components/ui/calendar";


const profileFormSchema = z.object({
  name: z.string().min(2, { message: "Name must be at least 2 characters." }).max(50, { message: "Name is too long." }),
  birthday: z.date({
    required_error: "A date of birth is required.",
  }),
});

export default function ProfilePage() {
  const { user } = useUser();
  
  const form = useForm<z.infer<typeof profileFormSchema>>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: {
      name: user?.displayName || "",
    },
  });

  const getInitials = (name: string | null | undefined) => {
    if (!name) {
       if (user?.isAnonymous) return "A";
       return "U";
    }
    const names = name.split(' ');
    if (names.length > 1) {
      return names[0][0] + names[names.length - 1][0];
    }
    return name.substring(0, 2);
  }

  function onSubmit(values: z.infer<typeof profileFormSchema>) {
    console.log(values);
    // Here you would typically save the data to your backend (e.g., Firestore)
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
            <CardContent>
              <div className="flex items-center gap-6 mb-6">
                <Avatar className="w-20 h-20">
                  <AvatarImage src={user?.photoURL ?? `https://picsum.photos/seed/placeholder-user/200`} alt="User avatar" />
                  <AvatarFallback>{getInitials(user?.displayName)}</AvatarFallback>
                </Avatar>
                 <div>
                    <p className="text-sm text-muted-foreground">You are currently signed in as an anonymous user.</p>
                     <Button asChild variant="link" className="p-0 h-auto">
                        <Link href="#">
                            Sign in to save your progress
                        </Link>
                     </Button>
                </div>
              </div>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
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
                      <FormItem className="flex flex-col">
                        <FormLabel>Date of birth</FormLabel>
                        <Popover>
                          <PopoverTrigger asChild>
                            <FormControl>
                              <Button
                                variant={"outline"}
                                className={cn(
                                  "w-[240px] pl-3 text-left font-normal",
                                  !field.value && "text-muted-foreground"
                                )}
                              >
                                {field.value ? (
                                  format(field.value, "PPP")
                                ) : (
                                  <span>Pick a date</span>
                                )}
                                <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                              </Button>
                            </FormControl>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0" align="start">
                            <Calendar
                              mode="single"
                              selected={field.value}
                              onSelect={field.onChange}
                              disabled={(date) =>
                                date > new Date() || date < new Date("1900-01-01")
                              }
                              initialFocus
                            />
                          </PopoverContent>
                        </Popover>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <Button type="submit">Save Changes</Button>
                </form>
              </Form>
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
