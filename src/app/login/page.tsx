"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import Link from "next/link";
import { useAuth, useUser } from "@/firebase";
import { useRouter } from "next/navigation";
import { useEffect, useState, useRef } from "react";
import { Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  AuthError,
  RecaptchaVerifier,
  signInWithPhoneNumber,
  ConfirmationResult,
} from "firebase/auth";

const phoneSchema = z.object({
  phone: z.string().min(10, "Please enter a valid phone number."),
});

const codeSchema = z.object({
  code: z.string().min(6, "Please enter the 6-digit code."),
});

declare global {
    interface Window {
        recaptchaVerifier?: RecaptchaVerifier;
    }
}

export default function LoginPage() {
  const auth = useAuth();
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [confirmationResult, setConfirmationResult] =
    useState<ConfirmationResult | null>(null);
  
  const recaptchaContainerRef = useRef<HTMLDivElement>(null);


  useEffect(() => {
    if (!isUserLoading && user) {
      router.push("/dashboard");
    }
  }, [user, isUserLoading, router]);

  const phoneForm = useForm<z.infer<typeof phoneSchema>>({
    resolver: zodResolver(phoneSchema),
    defaultValues: { phone: "" },
  });

  const codeForm = useForm<z.infer<typeof codeSchema>>({
    resolver: zodResolver(codeSchema),
    defaultValues: { code: "" },
  });

  useEffect(() => {
    if (auth && recaptchaContainerRef.current) {
        if (!window.recaptchaVerifier) {
            // The 'sign-in-button' is an invisible element reCAPTCHA will bind to.
            window.recaptchaVerifier = new RecaptchaVerifier(auth, recaptchaContainerRef.current, {
                size: "invisible",
                callback: (response: any) => {
                // reCAPTCHA solved, allow signInWithPhoneNumber.
                },
            });
        }
    }
  }, [auth, recaptchaContainerRef]);

  async function onPhoneSubmit(values: z.infer<typeof phoneSchema>) {
    setIsLoading(true);
    try {
      if(!window.recaptchaVerifier) {
        throw new Error("reCAPTCHA not initialized");
      }
      const verifier = window.recaptchaVerifier;
      const result = await signInWithPhoneNumber(auth, values.phone, verifier);
      setConfirmationResult(result);
    } catch (error) {
      console.error("SMS Error", error);
      const authError = error as AuthError;
      let errorMessage = "An unexpected error occurred. Please try again.";
      if (authError.code === "auth/invalid-phone-number") {
        errorMessage = "Invalid phone number. Please check and try again.";
      } else if (authError.code === "auth/too-many-requests") {
        errorMessage = "Too many requests. Please try again later.";
      }
      toast({
        variant: "destructive",
        title: "SMS Not Sent",
        description: errorMessage,
      });
    } finally {
      setIsLoading(false);
    }
  }

  async function onCodeSubmit(values: z.infer<typeof codeSchema>) {
    if (!confirmationResult) return;
    setIsLoading(true);
    try {
      await confirmationResult.confirm(values.code);
      // Let the useEffect handle the redirect
    } catch (error) {
      console.error("Code Verification Error", error);
      toast({
        variant: "destructive",
        title: "Login Failed",
        description: "The code you entered was incorrect. Please try again.",
      });
    } finally {
      setIsLoading(false);
    }
  }

  if (isUserLoading || user) {
    return (
      <div className="flex h-screen w-full flex-col items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="mt-4 text-lg text-muted-foreground">Loading...</p>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <div ref={recaptchaContainerRef}></div>
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="flex justify-center items-center mb-4">
            <svg
                xmlns="http://www.w3.org/2000/svg"
                width="48"
                height="48"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-12 h-12 text-primary"
              >
                <path d="M12 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z" />
                <path d="M12 21A9 9 0 1 0 3 8.3" />
                <path d="M12 22a9 9 0 0 0 9-9" />
                <path d="M12 3a9 9 0 0 0-9 9" />
                <path d="m3 8.3 2.5 2.6" />
                <path d="M5.54 11 3 8.3C4.51 4.31 7.92 2 12 2a9.96 9.96 0 0 1 6.33 2.24" />
              </svg>
          </div>
          <CardTitle className="font-headline text-3xl">
            {confirmationResult ? "Enter Code" : "Welcome Back"}
          </CardTitle>
          <CardDescription>
            {confirmationResult
              ? "We've sent a code to your phone."
              : "Sign in with your phone number to continue."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {!confirmationResult ? (
            <Form {...phoneForm}>
              <form
                onSubmit={phoneForm.handleSubmit(onPhoneSubmit)}
                className="space-y-6"
              >
                <FormField
                  control={phoneForm.control}
                  name="phone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Phone Number</FormLabel>
                      <FormControl>
                        <Input
                          type="tel"
                          placeholder="+1 555-555-5555"
                          {...field}
                          disabled={isLoading}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit" className="w-full" disabled={isLoading}>
                  {isLoading && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  Send Code
                </Button>
              </form>
            </Form>
          ) : (
            <Form {...codeForm}>
              <form
                onSubmit={codeForm.handleSubmit(onCodeSubmit)}
                className="space-y-6"
              >
                <FormField
                  control={codeForm.control}
                  name="code"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Verification Code</FormLabel>
                      <FormControl>
                        <Input
                          type="text"
                          placeholder="123456"
                          {...field}
                          disabled={isLoading}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit" className="w-full" disabled={isLoading}>
                  {isLoading && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  Verify & Sign In
                </Button>
              </form>
            </Form>
          )}

          <p className="mt-6 text-center text-sm text-muted-foreground">
            {confirmationResult ? "Didn't get a code? " : "Don't have an account? "}
            <Button
              variant="link"
              className="p-0 h-auto font-semibold text-primary hover:underline"
              onClick={() => {
                if (confirmationResult) {
                  setConfirmationResult(null);
                  phoneForm.reset();
                } else {
                  router.push("/signup");
                }
              }}
            >
              {confirmationResult ? "Try again" : "Sign up"}
            </Button>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
