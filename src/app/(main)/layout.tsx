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
import { useUser, useAuth } from "@/firebase";
import { useEffect } from "react";
import { Loader2 } from "lucide-react";
import { initiateAnonymousSignIn } from "@/firebase/non-blocking-login";

const menuItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutGrid },
  { href: "/mood-tracker", label: "Mood Tracker", icon: HeartPulse },
  { href: "/techniques", label: "Techniques", icon: Sparkles },
  { href: "/chat", label: "AI Coach", icon: MessageSquare },
  { href: "/progress", label: "Progress", icon: TrendingUp },
  { href: "/profile", label: "Profile", icon: User },
];

function AppSidebar() {
  const pathname = usePathname();
  const { isMobile, setOpenMobile } = useSidebar();
  
  const handleLinkClick = () => {
    if (isMobile) {
      setOpenMobile(false);
    }
  };

  return (
    <Sidebar>
      <SidebarHeader className="p-4">
        <Link href="/dashboard" className="flex items-center gap-2">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="w-8 h-8 text-primary"
          >
            <path d="M12 5V2" />
            <path d="M12 10v2" />
            <path d="M10 7.5a2.5 2.5 0 0 1 5 0" />
            <path d="M14 12v3.5a2.5 2.5 0 0 1-5 0V12" />
            <path d="M15.5 6.5a2.5 2.5 0 0 1 0 5" />
            <path d="M8.5 11.5a2.5 2.5 0 0 1 0-5" />
            <path d="M17.5 10a2.5 2.5 0 0 1 5 0" />
            <path d="M21 12v5.5a2.5 2.5 0 0 1-5 0V12" />
            <path d="M6.5 10a2.5 2.5 0 0 1-5 0" />
            <path d="m3 12 1 .5 1-1" />
            <path d="M3 12v5.5a2.5 2.5 0 0 0 5 0V12" />
          </svg>
          <span className="font-headline text-2xl font-semibold text-foreground">Serenify</span>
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
         <Link href="/dashboard" className="flex items-center gap-2">
           <svg
             xmlns="http://www.w3.org/2000/svg"
             viewBox="0 0 24 24"
             fill="none"
             stroke="currentColor"
             strokeWidth="1.5"
             strokeLinecap="round"
             strokeLinejoin="round"
             className="w-8 h-8 text-primary"
           >
            <path d="M12 5V2" />
            <path d="M12 10v2" />
            <path d="M10 7.5a2.5 2.5 0 0 1 5 0" />
            <path d="M14 12v3.5a2.5 2.5 0 0 1-5 0V12" />
            <path d="M15.5 6.5a2.5 2.5 0 0 1 0 5" />
            <path d="M8.5 11.5a2.5 2.5 0 0 1 0-5" />
            <path d="M17.5 10a2.5 2.5 0 0 1 5 0" />
            <path d="M21 12v5.5a2.5 2.5 0 0 1-5 0V12" />
            <path d="M6.5 10a2.5 2.5 0 0 1-5 0" />
            <path d="m3 12 1 .5 1-1" />
            <path d="M3 12v5.5a2.5 2.5 0 0 0 5 0V12" />
           </svg>
          <span className="font-headline text-xl font-semibold text-foreground">Serenify</span>
        </Link>
        <Button variant="ghost" size="icon" onClick={toggleSidebar}>
          <PanelLeft className="h-6 w-6" />
        </Button>
      </header>
    );
  }

export default function MainLayout({ children }: { children: React.ReactNode }) {
    const { user, loading } = useUser();
    
    if (loading) {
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
