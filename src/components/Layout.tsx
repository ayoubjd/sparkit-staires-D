import { LayoutGrid, Timer, Bookmark, FileText, Target as TargetIcon, Calendar, Orbit, TrendingUp } from "lucide-react";
import { NavLink, useLocation } from "react-router-dom";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";

const navItems = [
  { icon: LayoutGrid, label: "Projects", path: "/projects" },
  { icon: Timer, label: "Timer", path: "/timer" },
  { icon: Bookmark, label: "Read Later", path: "/read-later" },
  { icon: FileText, label: "Notes", path: "/notes" },
  { icon: TargetIcon, label: "Habits", path: "/habits" },
  { icon: Calendar, label: "Events", path: "/events" },
  { icon: Orbit, label: "Goals", path: "/goals" },
  { icon: TrendingUp, label: "Staircase", path: "/staircase" },
];

function AppSidebar() {
  const { open } = useSidebar();
  const location = useLocation();

  return (
    <Sidebar collapsible="icon" className="hidden md:flex">
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="flex items-center gap-2 px-2">
            <div className="h-6 w-6 rounded-lg bg-gradient-accent flex items-center justify-center">
              <LayoutGrid className="h-4 w-4 text-accent-foreground" />
            </div>
            {open && <span className="font-bold">ProductiviKit</span>}
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;
                return (
                  <SidebarMenuItem key={item.path}>
                    <SidebarMenuButton asChild isActive={isActive}>
                      <NavLink to={item.path}>
                        <Icon className="h-4 w-4" />
                        <span>{item.label}</span>
                      </NavLink>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}

function MobileBottomNav() {
  const location = useLocation();

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-card border-t border-border shadow-elevated">
      <ScrollArea className="w-full">
        <div className="flex items-center h-16 px-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={`flex flex-col items-center justify-center gap-1 min-w-[80px] h-full transition-colors ${
                  isActive ? "text-primary" : "text-muted-foreground"
                }`}
              >
                <Icon className={`h-5 w-5 ${isActive ? "scale-110" : ""}`} />
                <span className="text-xs font-medium whitespace-nowrap">{item.label}</span>
              </NavLink>
            );
          })}
        </div>
        <ScrollBar orientation="horizontal" />
      </ScrollArea>
    </nav>
  );
}

export const Layout = ({ children }: { children: React.ReactNode }) => {
  return (
    <SidebarProvider defaultOpen={true}>
      <div className="min-h-screen flex w-full bg-gradient-subtle">
        <AppSidebar />
        <div className="flex-1 flex flex-col">
          <header className="sticky top-0 z-50 h-14 border-b border-border bg-card/80 backdrop-blur-sm shadow-card flex items-center px-4">
            <SidebarTrigger className="hover:bg-accent hidden md:flex" />
            <div className="md:hidden flex items-center gap-2">
              <div className="h-6 w-6 rounded-lg bg-gradient-accent flex items-center justify-center">
                <LayoutGrid className="h-3 w-3 text-accent-foreground" />
              </div>
              <span className="font-bold text-sm">ProductiviKit</span>
            </div>
          </header>
          <main className="flex-1 p-4 md:p-6 pb-20 md:pb-6">{children}</main>
          <MobileBottomNav />
        </div>
      </div>
    </SidebarProvider>
  );
};
