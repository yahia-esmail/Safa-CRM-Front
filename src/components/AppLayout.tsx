import { useEffect } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Building2,
  ShoppingCart,
  Package,
  Users,
  Settings,
  Upload,
  Sparkles,
  TrendingUp,
  LogOut,
  Menu,
  Languages,
  CheckSquare,
} from "lucide-react";
import { useUiStore } from "@/stores/ui";
import { useAuthStore } from "@/stores/auth";
import { authApi } from "@/lib/services";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  SidebarFooter,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { toast } from "sonner";
import { NotificationsMenu } from "./NotificationsMenu";

const navMain = [
  { title: "Dashboard", url: "/dashboard", icon: LayoutDashboard },
  { title: "My Tasks", url: "/tasks", icon: CheckSquare },
  { title: "Companies", url: "/companies", icon: Building2 },
  { title: "Orders", url: "/orders", icon: ShoppingCart },
];

const navAi = [
  { title: "AI Email", url: "/ai/email", icon: Sparkles },
];

const navAdmin = [
  { title: "Solutions", url: "/solutions", icon: Package },
  { title: "Users", url: "/users", icon: Users },
  { title: "Exchange Rates", url: "/settings/rates", icon: Settings },
  { title: "Bulk Import", url: "/companies/import", icon: Upload },
  { title: "Import Logs", url: "/companies/import/logs", icon: Upload },
  { title: "AI Insights", url: "/ai/insights", icon: TrendingUp },
];

const navSuperAdmin = [
  { title: "SA Dashboard", url: "/superadmin", icon: LayoutDashboard },
  { title: "Tenants", url: "/superadmin/tenants", icon: Building2 },
  { title: "Plans", url: "/superadmin/plans", icon: Package },
  { title: "Audit Logs", url: "/superadmin/audit", icon: Settings },
];

function AppSidebar() {
  const { user, logout, refreshToken } = useAuthStore();
  const navigate = useNavigate();
  const isAdmin = user?.role === "Admin";
  const isSuperAdmin = user?.role === "SuperAdmin";

  const handleLogout = async () => {
    try {
      if (refreshToken) await authApi.logout(refreshToken);
    } catch {
      /* ignore */
    }
    logout();
    toast.success("Logged out");
    navigate("/login");
  };

  const linkCls = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors ${
      isActive
        ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium"
        : "text-sidebar-foreground/80 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"
    }`;

  return (
    <Sidebar>
      <SidebarHeader className="border-b border-sidebar-border px-4 py-4">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-md gradient-primary text-primary-foreground font-bold">
            S
          </div>
          <div>
            <div className="text-sidebar-foreground font-semibold">Safa CRM</div>
            <div className="text-xs text-sidebar-foreground/60">Travel & Umrah</div>
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent>
        {!isSuperAdmin && (
          <>
            <SidebarGroup>
              <SidebarGroupLabel>Main</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {navMain.map((item) => (
                    <SidebarMenuItem key={item.url}>
                      <SidebarMenuButton asChild>
                        <NavLink to={item.url} end className={linkCls}>
                          <item.icon className="h-4 w-4" />
                          <span>{item.title}</span>
                        </NavLink>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>

            <SidebarGroup>
              <SidebarGroupLabel>AI</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {navAi.map((item) => (
                    <SidebarMenuItem key={item.url}>
                      <SidebarMenuButton asChild>
                        <NavLink to={item.url} className={linkCls}>
                          <item.icon className="h-4 w-4" />
                          <span>{item.title}</span>
                        </NavLink>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </>
        )}

        {isAdmin && (
          <SidebarGroup>
            <SidebarGroupLabel>Admin</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {navAdmin.map((item) => (
                  <SidebarMenuItem key={item.url}>
                    <SidebarMenuButton asChild>
                      <NavLink to={item.url} className={linkCls}>
                        <item.icon className="h-4 w-4" />
                        <span>{item.title}</span>
                      </NavLink>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}

        {isSuperAdmin && (
          <SidebarGroup>
            <SidebarGroupLabel>Super Admin</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {navSuperAdmin.map((item) => (
                  <SidebarMenuItem key={item.url}>
                    <SidebarMenuButton asChild>
                      <NavLink to={item.url} end className={linkCls}>
                        <item.icon className="h-4 w-4" />
                        <span>{item.title}</span>
                      </NavLink>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}
      </SidebarContent>
      <SidebarFooter className="border-t border-sidebar-border p-4">
        <div className="flex items-center gap-3">
          <Avatar className="h-9 w-9">
            <AvatarFallback className="bg-sidebar-primary text-sidebar-primary-foreground">
              {user?.name?.[0]?.toUpperCase() || "?"}
            </AvatarFallback>
          </Avatar>
          <NavLink to="/profile" className="flex-1 min-w-0 hover:opacity-80">
            <div className="text-sm font-medium text-sidebar-foreground truncate">
              {user?.name}
            </div>
            <div className="text-xs text-sidebar-foreground/60 truncate">{user?.role}</div>
          </NavLink>
          <Button
            variant="ghost"
            size="icon"
            className="text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent"
            onClick={handleLogout}
          >
            <LogOut className="h-4 w-4" />
          </Button>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}

export default function AppLayout() {
  const { dir, setDir, toggleDir } = useUiStore();
  useEffect(() => {
    setDir(dir);
  }, [dir, setDir]);
  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-background">
        <AppSidebar />
        <div className="flex-1 flex flex-col min-w-0">
          <header className="h-14 flex items-center gap-2 border-b bg-card px-4 sticky top-0 z-10">
            <SidebarTrigger>
              <Menu className="h-5 w-5" />
            </SidebarTrigger>
            <div className="flex-1" />
            <NotificationsMenu />
            <Button variant="ghost" size="sm" onClick={toggleDir} className="gap-2">
              <Languages className="h-4 w-4" />
              {dir === "ltr" ? "AR" : "EN"}
            </Button>
          </header>
          <main className="flex-1 p-6 overflow-auto">
            <Outlet />
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
