import React, { useEffect, useState } from "react";
import {
  Users,
  UserCheck,
  UserX,
  LogOut,
  KeyRound,
  Filter,
  Menu,
  Home,
  Shield,
  Gift,
  HelpCircle,
  Package,
  FileText,
  MessageCircle,
  Settings,
  Bell,
  ChevronRight,
  ChevronDown,
  Eye,
  EyeOff,
  LucideIcon,
} from "lucide-react";
import { Button } from "./ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "./ui/card";
import { Badge } from "./ui/badge";
import { Input } from "./ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from "./ui/sidebar";
import { Separator } from "./ui/separator";
import { Users as UsersComponent } from "./Users";
import { Roles } from "./Roles";
import { Reports } from "./Reports";
import { ApiResponse, PaginationInfo } from "../types/common";
import { userPlansApi, ApiError, usersApi } from "../utils/api";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "./ui/dialog";
import { Label } from "./ui/label";
import { ApplicationSettings } from "./ApplicationSettings";
import { CoachNotificationSettings } from "./CoachNotificationSettings";
import { AthleteNotificationSettings } from "./AthleteNotificationSettings";
import { PaymentSettings } from "./PaymentSettings";
import { UserQueries } from "./UserQueries";
import { Packages } from "./Packages";
import { PromotionalCoupons } from "./PromotionalCoupons";
import { ChatMessages } from "./ChatMessages";
import { MailSender } from "./MailSender";
import { toast } from "sonner";
import { cn } from "./ui/utils";

interface DashboardProps {
  onLogout: () => void;
}

interface Stats {
  title: string;
  value: string;
  description: string;
  icon: LucideIcon;
  trend: string;
}

type MenuItem = {
  id: string;
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
  submenu?: MenuItem[];
};

const menuItems: MenuItem[] = [
  {
    id: "overview",
    title: "Overview",
    icon: Home,
  },
  {
    id: "users",
    title: "User Management",
    icon: Users,
    badge: 1247,
    submenu: [
      { id: "all-users", title: "All Users", icon: Users },
      { id: "coaches", title: "Coaches", icon: UserCheck },
      { id: "athletes", title: "Athletes", icon: UserCheck },
      { id: "agents", title: "Agents", icon: UserX },
    ],
  },
  {
    id: "roles",
    title: "Roles",
    icon: Shield,
  },
  {
    id: "packages",
    title: "Packages",
    icon: Package,
  },
  {
    id: "chat",
    title: "Chat Messages",
    icon: MessageCircle,
    badge: 23,
  },
  {
    id: "coupons",
    title: "Promotional Coupons",
    icon: Gift,
  },
  {
    id: "reports",
    title: "Reports",
    icon: FileText,
  },
  {
    id: "queries",
    title: "User Queries",
    icon: HelpCircle,
    badge: 7,
  },
  {
    id: "mail",
    title: "Bulk Mail Sender",
    icon: FileText,
  },
  {
    id: "settings",
    title: "Settings",
    icon: Settings,
    submenu: [
      { id: "app-settings", title: "Application Settings", icon: Settings },
      { id: "coach-notifications", title: "Coach Notifications", icon: Bell },
      {
        id: "athlete-notifications",
        title: "Athlete Notifications",
        icon: Bell,
      },
      { id: "payment-settings", title: "Payment Settings", icon: Settings },
    ],
  },
];

export function Dashboard({ onLogout }: DashboardProps) {
  const [activeTab, setActiveTab] = useState("overview");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState<PaginationInfo | null>(null);
  const [stats, setStats] = useState<Stats[]>([]);
  const [expandedItems, setExpandedItems] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterRole, setFilterRole] = useState("all");
  const { state } = useSidebar();

  // Change password dialog
  const [showChangePwd, setShowChangePwd] = useState(false);
  const [pwdForm, setPwdForm] = useState({ current: "", next: "", confirm: "" });
  const [pwdError, setPwdError] = useState("");
  const [pwdLoading, setPwdLoading] = useState(false);
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNext, setShowNext] = useState(false);

  // Initial load
  useEffect(() => {
    loadStatistics()
  }, []);

  // Load stats
  const loadStatistics = async (page = 1) => {
    try {
      setIsLoading(true);
      setError(null);
      
      const params = {
        page,
        limit: 10,
      };

      const response: ApiResponse = await usersApi.getUsersStatistics(params);
      
      if (response.success) {
        setStats(response.data?.stats || []);
      } else if ((response as any).isOffline) {
        // Backend offline — show empty stats without error toast
        setStats([]);
      } else {
        throw new Error(response.message || 'Failed to load user stats');
      }
    } catch (err) {
      const errorMessage = err instanceof ApiError 
        ? `${err.message} (${err.status})` 
        : 'Failed to load user stats';
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };
  
  const toggleExpanded = (itemId: string) => {
    setExpandedItems((prev) =>
      prev.includes(itemId)
        ? prev.filter((id) => id !== itemId)
        : [...prev, itemId]
    );
  };

  const handleLogout = () => {
    localStorage.removeItem("authToken");
    onLogout();
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwdError("");
    if (pwdForm.next.length < 8) { setPwdError("New password must be at least 8 characters"); return; }
    if (pwdForm.next !== pwdForm.confirm) { setPwdError("Passwords do not match"); return; }
    const userData = JSON.parse(localStorage.getItem("userData") || "{}");
    const phone = userData.phoneNumber;
    if (!phone) { setPwdError("Session expired — please log in again"); return; }
    setPwdLoading(true);
    try {
      await usersApi.changePassword(phone, pwdForm.current, pwdForm.next);
      toast.success("Password changed successfully");
      setShowChangePwd(false);
      setPwdForm({ current: "", next: "", confirm: "" });
    } catch (err: any) {
      setPwdError(err?.message || "Failed to change password");
    } finally {
      setPwdLoading(false);
    }
  };

  const getActiveComponent = () => {
    switch (activeTab) {
      case "overview":
        return (
          <OverviewContent searchTerm={searchTerm} filterRole={filterRole} stats={stats}/>
        );
      case "all-users":
      case "users":
        return (
          <UsersComponent searchTerm={searchTerm} filterRole={filterRole} />
        );
      case "coaches":
        return (
          <UsersComponent searchTerm={searchTerm} filterRole="COACH" />
        );
      case "athletes":
        return (
          <UsersComponent searchTerm={searchTerm} filterRole="ATHLETE" />
        );
      case "agents":
        return (
          <UsersComponent searchTerm={searchTerm} filterRole="AGENT" />
        );
      case "roles":
        return <Roles />;
      case "packages":
        return <Packages />;
      case "chat":
        return <ChatMessages />;
      case "coupons":
        return <PromotionalCoupons />;
      case "reports":
        return <Reports />;
      case "queries":
        return <UserQueries />;
      case "mail":
        return <MailSender />;
      case "app-settings":
        return <ApplicationSettings />;
      case "coach-notifications":
        return <CoachNotificationSettings />;
      case "athlete-notifications":
        return <AthleteNotificationSettings />;
      case "payment-settings":
        return <PaymentSettings />;
      default:
        return (
          <OverviewContent searchTerm={searchTerm} filterRole={filterRole} stats={stats}/>
        );
    }
  };

  const renderMenuItem = (item: MenuItem, depth: number = 0) => {
    const isExpanded = expandedItems.includes(item.id);
    const isActive = activeTab === item.id;
    const hasSubmenu = item.submenu && item.submenu.length > 0;

    return (
      <div key={item.id}>
        <SidebarMenuButton
          className={`w-full justify-between ${
            isActive ? "bg-sidebar-accent text-sidebar-accent-foreground" : ""
          }`}
          style={{ paddingLeft: `${(depth + 1) * 12}px` }}
          onClick={() => {
            if (hasSubmenu) {
              toggleExpanded(item.id);
            } else {
              setActiveTab(item.id);
            }
          }}
        >
          <div className="flex items-center gap-2">
            <item.icon className="h-4 w-4" />
            <span className="flex-1 text-left">{item.title}</span>
          </div>
          <div className="flex items-center gap-1">
            {item.badge && (
              <Badge variant="secondary" className="h-5 text-xs">
                {item.badge}
              </Badge>
            )}
            {hasSubmenu && (
              <ChevronDown
                className={`h-4 w-4 transition-transform ${
                  isExpanded ? "rotate-180" : ""
                }`}
              />
            )}
          </div>
        </SidebarMenuButton>

        {hasSubmenu && isExpanded && item.submenu && (
          <div className="mt-1">
            {item.submenu.map((subItem) => renderMenuItem(subItem, depth + 1))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="flex min-h-screen w-full">
      <Sidebar className="border-r">
        <SidebarHeader className="border-b p-4">
          <div className="flex items-center gap-2">
            <img
              src="https://admin.coachable-app.com/images/logo.jpeg"
              alt="Coachable"
              className="h-8 w-8 rounded-md object-cover"
            />
            <div>
              <h2 className="font-semibold">Coachable Admin</h2>
              <p className="text-xs text-muted-foreground">Dashboard v2.0</p>
            </div>
          </div>
        </SidebarHeader>

        <SidebarContent>
          <SidebarMenu className="p-2">
            {menuItems.map((item) => (
              <SidebarMenuItem key={item.id}>
                {renderMenuItem(item)}
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarContent>

        <SidebarFooter className="border-t p-4">
          <Button
            variant="ghost"
            className="w-full justify-start gap-2 text-muted-foreground hover:text-foreground"
            onClick={() => setShowChangePwd(true)}
          >
            <KeyRound className="h-4 w-4" />
            Change Password
          </Button>
          <Button
            variant="ghost"
            className="w-full justify-start gap-2 text-muted-foreground hover:text-foreground"
            onClick={handleLogout}
          >
            <LogOut className="h-4 w-4" />
            Logout
          </Button>
        </SidebarFooter>

        {/* Change Password Dialog */}
        <Dialog open={showChangePwd} onOpenChange={(o) => { setShowChangePwd(o); if (!o) { setPwdForm({ current: "", next: "", confirm: "" }); setPwdError(""); } }}>
          <DialogContent className="max-w-sm">
            <DialogHeader>
              <DialogTitle>Change Password</DialogTitle>
              <DialogDescription>Enter your current password and choose a new one.</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleChangePassword} className="space-y-4 pt-2">
              {/* Current password */}
              <div className="space-y-1">
                <Label htmlFor="pwd-current">Current Password</Label>
                <div className="relative">
                  <Input
                    id="pwd-current"
                    type={showCurrent ? "text" : "password"}
                    placeholder="Current password"
                    value={pwdForm.current}
                    onChange={(e) => setPwdForm((p) => ({ ...p, current: e.target.value }))}
                    required
                  />
                  <Button type="button" variant="ghost" size="sm"
                    className="absolute right-0 top-0 h-full px-3 hover:bg-transparent"
                    onClick={() => setShowCurrent((v) => !v)}>
                    {showCurrent ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </Button>
                </div>
              </div>
              {/* New password */}
              <div className="space-y-1">
                <Label htmlFor="pwd-new">New Password</Label>
                <div className="relative">
                  <Input
                    id="pwd-new"
                    type={showNext ? "text" : "password"}
                    placeholder="Min 8 characters"
                    value={pwdForm.next}
                    onChange={(e) => setPwdForm((p) => ({ ...p, next: e.target.value }))}
                    required
                  />
                  <Button type="button" variant="ghost" size="sm"
                    className="absolute right-0 top-0 h-full px-3 hover:bg-transparent"
                    onClick={() => setShowNext((v) => !v)}>
                    {showNext ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </Button>
                </div>
              </div>
              {/* Confirm */}
              <div className="space-y-1">
                <Label htmlFor="pwd-confirm">Confirm New Password</Label>
                <Input
                  id="pwd-confirm"
                  type="password"
                  placeholder="Repeat new password"
                  value={pwdForm.confirm}
                  onChange={(e) => setPwdForm((p) => ({ ...p, confirm: e.target.value }))}
                  required
                />
              </div>
              {pwdError && <p className="text-sm text-destructive">{pwdError}</p>}
              <div className="flex justify-end gap-2 pt-1">
                <Button type="button" variant="outline" onClick={() => setShowChangePwd(false)}>Cancel</Button>
                <Button type="submit" disabled={pwdLoading}>
                  {pwdLoading
                    ? <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />Saving...</>
                    : "Update Password"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </Sidebar>

      <div className="flex-1 flex flex-col">
        <header
          className={cn(
            "border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60",
            state === "expanded" ? "lg:pl-64" : "lg:pl-6"
          )}
        >
          <div className="flex h-14 items-center gap-4 px-4 lg:px-6">
            <SidebarTrigger />
            <div className="flex-1" />
            {(activeTab === "all-users" ||
              activeTab === "users" ||
              activeTab === "overview") && (
              <div className="flex items-center gap-2">
                <div className="relative">
                  <Input
                    placeholder="Search users..."
                    className="w-64"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                <Select value={filterRole} onValueChange={setFilterRole}>
                  <SelectTrigger className="w-32">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Roles</SelectItem>
                    <SelectItem value="COACH">Coaches</SelectItem>
                    <SelectItem value="ATHLETE">Athletes</SelectItem>
                    <SelectItem value="AGENT">Agents</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>
        </header>

        <main
          className={cn(
            "flex-1 p-4 lg:p-6 transition-all duration-300",
            state === "expanded" ? "lg:pl-72" : "lg:pl-16"
          )}
        >
          {getActiveComponent()}
        </main>
      </div>
    </div>
  );
}

function OverviewContent({
  searchTerm,
  filterRole,
  stats,
}: {
  searchTerm: string;
  filterRole: string;
  stats: any[];
}) {

  const iconMap: Record<string, LucideIcon> = {
    Users,
    UserCheck,
    UserX,
  };

  const uiStats = stats.map(stat => ({
    ...stat,
    icon: iconMap[stat.icon] ?? Users, // fallback to Users
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1>Admin Dashboard</h1>
        <p>Manage your Coachable platform from this central hub.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {uiStats?.map((stat, index) => (
          <Card key={index}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {stat.title}
              </CardTitle>
              <stat.icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              <p className="text-xs text-muted-foreground">
                {stat.description}
              </p>
              <div className="flex items-center gap-1 mt-1">
                {stat.trend && (
                  <>
                    <Badge
                      variant={
                        stat.trend.startsWith("+") ? "default" : "destructive"
                      }
                      className="text-xs"
                    >
                      {stat.trend}
                    </Badge>
                    <span className="text-xs text-muted-foreground">
                      from last month
                    </span>
                  </>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>
              Latest user actions and system events
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                {
                  action: "New coach registration",
                  user: "Sarah Johnson",
                  time: "2 minutes ago",
                },
                {
                  action: "Report submitted",
                  user: "Mike Chen",
                  time: "15 minutes ago",
                },
                {
                  action: "Payment processed",
                  user: "Emma Davis",
                  time: "1 hour ago",
                },
                {
                  action: "Profile updated",
                  user: "Alex Thompson",
                  time: "2 hours ago",
                },
              ].map((activity, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium">{activity.action}</p>
                    <p className="text-xs text-muted-foreground">
                      {activity.user}
                    </p>
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {activity.time}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>System Health</CardTitle>
            <CardDescription>Platform performance and status</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                { metric: "API Response Time", value: "245ms", status: "good" },
                {
                  metric: "Database Performance",
                  value: "98.5%",
                  status: "excellent",
                },
                {
                  metric: "User Satisfaction",
                  value: "4.8/5",
                  status: "excellent",
                },
                {
                  metric: "System Uptime",
                  value: "99.9%",
                  status: "excellent",
                },
              ].map((metric, index) => (
                <div key={index} className="flex items-center justify-between">
                  <span className="text-sm">{metric.metric}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium">{metric.value}</span>
                    <div
                      className={`h-2 w-2 rounded-full ${
                        metric.status === "excellent"
                          ? "bg-green-500"
                          : metric.status === "good"
                          ? "bg-yellow-500"
                          : "bg-red-500"
                      }`}
                    />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
