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
import { usePathname } from "next/navigation";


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
                width="48"
                height="48"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-8 h-8 text-primary"
              >
                <path d="M14.2 19c-1.5-1.5-2-3-2.2-4.5" />
                <path d="M9.8 5c1.5 1.5 2 3 2.2 4.5" />
                <path d="M12 12a3 3 0 1 1-3 3" />
                <path d="M12 12a3 3 0 1 0 3-3" />
                <path d="M14.2 5c-1.5 1.5-2 3-2.2 4.5" />
                <path d="M9.8 19c1.5-1.5 2-3 2.2-4.5" />
                <path d="M7.5 9.8C6 9.8 5 10.3 5 12a3 3 0 0 0 3 3c1.5 0 2.5-.5 3.5-1.5" />
                <path d="M16.5 14.2c1.5 0 2.5-.5 2.5-2.2a3 3 0 0 0-3-3c-1.5 0-2.5.5-3.5 1.5" />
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
                width="48"
                height="48"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-8 h-8 text-primary"
              >
                <path d="M14.2 19c-1.5-1.5-2-3-2.2-4.5" />
                <path d="M9.8 5c1.5 1.5 2 3 2.2 4.5" />
                <path d="M12 12a3 3 0 1 1-3 3" />
                <path d="M12 12a3 3 0 1 0 3-3" />
                <path d="M14.2 5c-1.5 1.5-2 3-2.2 4.5" />
                <path d="M9.8 19c1.5-1.5 2-3 2.2-4.5" />
                <path d="M7.5 9.8C6 9.8 5 10.3 5 12a3 3 0 0 0 3 3c1.5 0 2.5-.5 3.5-1.5" />
                <path d="M16.5 14.2c1.5 0 2.5-.5 2.5-2.2a3 3 0 0 0-3-3c-1.5 0-2.5.5-3.5 1.5" />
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
