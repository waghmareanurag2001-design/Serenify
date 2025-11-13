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
import { useUser, useAuth, initiateAnonymousSignIn } from "@/firebase";
import { Loader2 } from "lucide-react";
import { useEffect, useState } from "react";

function Logo() {
    return (
        <div className="flex items-center gap-2">
            <Leaf className="w-8 h-8 text-primary" />
            <span className="font-headline text-2xl font-semibold text-foreground">Serenify</span>
        </div>
    )
}

function AppSidebar() {
  const pathname = usePathname();
  const { isMobile, setOpenMobile } = useSidebar();
  
  const menuItems = [
    { href: "/dashboard", label: "Dashboard", icon: LayoutGrid },
    { href: "/mood-tracker", label: "Mood Tracker", icon: HeartPulse },
    { href: "/techniques", label: "Techniques", icon: Sparkles },
    { href: "/chat", label: "AI Coach", icon: MessageSquare },
    { href: "/progress", label: "Progress", icon: TrendingUp },
    { href: "/profile", label: "Profile", icon: User },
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
    const { user, isUserLoading } = useUser();
    const auth = useAuth();
    const [isClient, setIsClient] = useState(false);
    
    useEffect(() => {
        setIsClient(true);
    }, []);

    useEffect(() => {
        if (isClient && !isUserLoading && !user && auth) {
            initiateAnonymousSignIn(auth);
        }
    }, [isClient, isUserLoading, user, auth]);

    if (isClient && (isUserLoading || !user)) {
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
          <SidebarInset className="bg-background flex-1 overflow-auto animate-fade-in">
            {user ? children : null}
          </SidebarInset>
        </div>
      </div>
    </SidebarProvider>
  );
}
