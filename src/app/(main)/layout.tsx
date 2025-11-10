"use client"
import Link from "next/link";
import {
  LayoutGrid,
  HeartPulse,
  Sparkles,
  MessageSquare,
  TrendingUp,
  User,
  PanelLeft,
  Leaf,
} from "lucide-react";
import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarInset,
  useSidebar,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { usePathname, useRouter } from "next/navigation";
import { useUser, useFirestore, useDoc, useMemoFirebase } from "@/firebase";
import { doc } from 'firebase/firestore';
import { useEffect } from "react";
import { Loader2 } from "lucide-react";
import { initiateAnonymousSignIn } from "@/firebase/non-blocking-login";
import { useTranslation } from "@/hooks/use-translation";

function Logo() {
    const { t } = useTranslation();
    return (
        <div className="flex items-center gap-2">
            <Leaf className="w-8 h-8 text-primary" />
            <span className="font-headline text-2xl font-semibold text-foreground">{t('appName')}</span>
        </div>
    )
}

function AppSidebar() {
  const pathname = usePathname();
  const { isMobile, setOpenMobile } = useSidebar();
  const { t } = useTranslation();
  
  const menuItems = [
    { href: "/dashboard", label: t('dashboard.title'), icon: LayoutGrid },
    { href: "/mood-tracker", label: t('moodTracker.title'), icon: HeartPulse },
    { href: "/techniques", label: t('techniques.title'), icon: Sparkles },
    { href: "/chat", label: t('aiCoach.title'), icon: MessageSquare },
    { href: "/progress", label: t('progress.title'), icon: TrendingUp },
    { href: "/profile", label: t('profile.title'), icon: User },
  ];

  const handleLinkClick = () => {
    if (isMobile) {
      setOpenMobile(false);
    }
  };

  return (
    <Sidebar>
      <SidebarHeader className="p-4">
        <Link href="/dashboard">
          <Logo />
        </Link>
      </SidebarHeader>
      <SidebarContent>
        <SidebarMenu>
          {menuItems.map((item) => (
            <SidebarMenuItem key={item.label}>
               <SidebarMenuButton
                asChild
                isActive={pathname === item.href}
                tooltip={item.label}
                onClick={handleLinkClick}
              >
                <Link href={item.href}>
                  <item.icon />
                  <span>{item.label}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarContent>
    </Sidebar>
  );
}

function MobileHeader() {
    const { toggleSidebar } = useSidebar();
    return (
      <header className="md:hidden flex items-center justify-between p-4 border-b">
         <Link href="/dashboard">
          <Logo />
        </Link>
        <Button variant="ghost" size="icon" onClick={toggleSidebar}>
          <PanelLeft className="h-6 w-6" />
        </Button>
      </header>
    );
  }

export default function MainLayout({ children }: { children: React.ReactNode }) {
    const { user, loading: isUserLoading } = useUser();
    const firestore = useFirestore();
    const { setLanguage, language } = useTranslation();

    const userProfileRef = useMemoFirebase(() => {
        if (!user || !firestore) return null;
        return doc(firestore, `users/${user.uid}/user_profile/${user.uid}`);
    }, [user, firestore]);

    const { data: userProfile, isLoading: isProfileLoading } = useDoc<{language?: string}>(userProfileRef);

    useEffect(() => {
        // Don't do anything while user or profile is loading to avoid race conditions
        if (isUserLoading || isProfileLoading) return;

        // If a profile exists and has a language set, apply it
        if (userProfile?.language && userProfile.language !== language) {
            setLanguage(userProfile.language);
        } else if (!userProfile && language !== 'en') {
            // If there's no profile (e.g., new anonymous user), default to English
            // This prevents the app from being "stuck" in a language from a previous user's local storage
            setLanguage('en');
        }
    }, [userProfile, isUserLoading, isProfileLoading, language, setLanguage]);

    if (isUserLoading) {
      return (
        <div className="flex h-screen items-center justify-center">
          <Loader2 className="h-12 w-12 animate-spin text-primary" />
        </div>
      );
    }
    
  return (
    <SidebarProvider>
      <div className="flex min-h-screen">
        <AppSidebar />
        <div className="flex-1 flex flex-col">
          <MobileHeader />
          <SidebarInset className="bg-background flex-1 overflow-auto">
            {children}
          </SidebarInset>
        </div>
      </div>
    </SidebarProvider>
  );
}
