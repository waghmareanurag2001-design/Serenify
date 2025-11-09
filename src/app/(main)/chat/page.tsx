"use client";

import { useState, useRef, useEffect } from "react";
import {
  provideAiStressReliefCoaching
} from "@/ai/flows/provide-ai-stress-relief-coaching";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Send, User, Bot, Loader2, AlertTriangle } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

interface Message {
  role: "user" | "assistant";
  content: string;
}

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content: "Hello! I'm your AI Stress Relief Coach. How are you feeling today? Feel free to share what's on your mind.",
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // This is a workaround to scroll to the bottom. A more robust solution might use a specific library.
    setTimeout(() => {
       if(scrollAreaRef.current) {
        const viewport = scrollAreaRef.current.querySelector('div[data-radix-scroll-area-viewport]');
        if (viewport) {
          viewport.scrollTop = viewport.scrollHeight;
        }
      }
    }, 100);
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMessage: Message = { role: "user", content: input };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    try {
      const response = await provideAiStressReliefCoaching({ message: input });
      const assistantMessage: Message = {
        role: "assistant",
        content: response.response,
      };
      setMessages((prev) => [...prev, assistantMessage]);
    } catch (error) {
      console.error("Error with AI response:", error);
       const errorMessage: Message = {
        role: "assistant",
        content: "I'm sorry, I'm having trouble connecting right now. Please try again in a moment.",
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="h-[calc(100vh-var(--header-height,0px))] md:h-screen flex flex-col p-0 md:p-4">
      <header className="md:hidden p-4 border-b">
         <h1 className="font-headline text-xl font-bold text-foreground text-center">
            AI Coach
          </h1>
      </header>
       <div className="hidden md:block mb-4 md:mb-8 text-center">
        <h1 className="font-headline text-3xl md:text-4xl font-bold text-foreground">
          AI Coach
        </h1>
        <p className="text-muted-foreground mt-2 text-lg max-w-2xl mx-auto">
          A safe space to talk about your feelings and get supportive guidance.
        </p>
      </div>

       <Alert variant="destructive" className="mb-4 bg-yellow-50 border-yellow-200 text-yellow-800 [&>svg]:text-yellow-600 dark:bg-yellow-950 dark:border-yellow-800 dark:text-yellow-200 dark:[&>svg]:text-yellow-400">
        <AlertTriangle className="h-4 w-4" />
        <AlertTitle className="font-bold">Important Disclaimer</AlertTitle>
        <AlertDescription>
            This AI Coach is for supportive guidance and is not a replacement for professional medical advice. If you are in distress, please consult a qualified healthcare specialist.
        </AlertDescription>
      </Alert>

      <div className="flex-1 flex flex-col bg-card border rounded-lg overflow-hidden">
        <ScrollArea className="flex-1 p-4 md:p-6" ref={scrollAreaRef}>
          <div className="space-y-6">
            {messages.map((message, index) => (
              <div
                key={index}
                className={cn(
                  "flex items-start gap-3",
                  message.role === "user" ? "justify-end" : "justify-start"
                )}
              >
                {message.role === "assistant" && (
                   <Avatar className="w-8 h-8 border-2 border-primary/50">
                    <AvatarFallback>
                      <Bot className="w-5 h-5 text-primary"/>
                    </AvatarFallback>
                  </Avatar>
                )}
                <div
                  className={cn(
                    "max-w-md rounded-2xl p-3 text-base",
                    message.role === "user"
                      ? "bg-primary text-primary-foreground rounded-br-none"
                      : "bg-muted text-muted-foreground rounded-bl-none"
                  )}
                >
                  <p>{message.content}</p>
                </div>
                 {message.role === "user" && (
                  <Avatar className="w-8 h-8">
                    <AvatarFallback>
                      <User className="w-5 h-5"/>
                    </AvatarFallback>
                  </Avatar>
                )}
              </div>
            ))}
             {isLoading && (
              <div className="flex items-start gap-3 justify-start">
                <Avatar className="w-8 h-8 border-2 border-primary/50">
                  <AvatarFallback>
                    <Bot className="w-5 h-5 text-primary"/>
                  </AvatarFallback>
                </Avatar>
                <div className="bg-muted rounded-2xl p-3 rounded-bl-none">
                  <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
                </div>
              </div>
            )}
          </div>
        </ScrollArea>
        <div className="border-t p-4 bg-background">
          <form onSubmit={handleSendMessage} className="flex items-center gap-3">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type your message..."
              className="flex-1"
              disabled={isLoading}
            />
            <Button type="submit" size="icon" disabled={isLoading || !input.trim()}>
              <Send className="h-5 w-5" />
            </Button>
          </form>
        </div>
      </div>
    </main>
  );
}
