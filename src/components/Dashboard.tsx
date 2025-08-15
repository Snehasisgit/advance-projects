import React, { useState } from "react";
import { 
  Users, 
  UserCheck, 
  UserX, 
  LogOut, 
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
  ChevronDown
} from "lucide-react";
import { Button } from "./ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Input } from "./ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarTrigger, useSidebar } from "./ui/sidebar";
import { Separator } from "./ui/separator";
import { Users as UsersComponent } from "./Users";
import { Roles } from "./Roles";
import { Reports } from "./Reports";
import { ApplicationSettings } from "./ApplicationSettings";
import { CoachNotificationSettings } from "./CoachNotificationSettings";
import { AthleteNotificationSettings } from "./AthleteNotificationSettings";
import { PaymentSettings } from "./PaymentSettings";
import { UserQueries } from "./UserQueries";
import { Packages } from "./Packages";
import { PromotionalCoupons } from "./PromotionalCoupons";
import { ChatMessages } from "./ChatMessages";
import { MailSender } from "./MailSender";
import { cn } from "./ui/utils";

interface DashboardProps {
  onLogout: () => void;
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
    icon: Home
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
      { id: "agents", title: "Agents", icon: UserX }
    ]
  },
  {
    id: "roles",
    title: "Roles",
    icon: Shield
  },
  {
    id: "packages",
    title: "Packages",
    icon: Package
  },
  {
    id: "chat",
    title: "Chat Messages",
    icon: MessageCircle,
    badge: 23
  },
  {
    id: "coupons",
    title: "Promotional Coupons",
    icon: Gift
  },
  {
    id: "reports",
    title: "Reports",
    icon: FileText
  },
  {
    id: "queries",
    title: "User Queries",
    icon: HelpCircle,
    badge: 7
  },
  {
    id: "mail",
    title: "Bulk Mail Sender",
    icon: FileText
  },
  {
    id: "settings",
    title: "Settings",
    icon: Settings,
    submenu: [
      { id: "app-settings", title: "Application Settings", icon: Settings },
      { id: "coach-notifications", title: "Coach Notifications", icon: Bell },
      { id: "athlete-notifications", title: "Athlete Notifications", icon: Bell },
      { id: "payment-settings", title: "Payment Settings", icon: Settings }
    ]
  }
];

export function Dashboard({ onLogout }: DashboardProps) {
  const [activeTab, setActiveTab] = useState("overview");
  const [expandedItems, setExpandedItems] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterRole, setFilterRole] = useState("all");
  const { state } = useSidebar();
  const toggleExpanded = (itemId: string) => {
    setExpandedItems(prev => 
      prev.includes(itemId) 
        ? prev.filter(id => id !== itemId)
        : [...prev, itemId]
    );
  };

  const handleLogout = () => {
    localStorage.removeItem("authToken");
    onLogout();
  };

  const getActiveComponent = () => {
    switch (activeTab) {
      case "overview":
        return <OverviewContent searchTerm={searchTerm} filterRole={filterRole} />;
      case "all-users":
      case "users":
        return <UsersComponent searchTerm={searchTerm} filterRole={filterRole} />;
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
        return <OverviewContent searchTerm={searchTerm} filterRole={filterRole} />;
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
            isActive ? 'bg-sidebar-accent text-sidebar-accent-foreground' : ''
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
                  isExpanded ? 'rotate-180' : ''
                }`} 
              />
            )}
          </div>
        </SidebarMenuButton>
        
        {hasSubmenu && isExpanded && item.submenu && (
          <div className="mt-1">
            {item.submenu.map(subItem => renderMenuItem(subItem, depth + 1))}
          </div>
        )}
      </div>
    );
  };

  return (
    <SidebarProvider>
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
              {menuItems.map(item => (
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
              onClick={handleLogout}
            >
              <LogOut className="h-4 w-4" />
              Logout
            </Button>
          </SidebarFooter>
        </Sidebar>

        <div className="flex-1 flex flex-col">
          <header className={cn(
            "border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60",
            state === "expanded" ? "lg:pl-64" : "lg:pl-6"
          )}>
            <div className="flex h-14 items-center gap-4 px-4 lg:px-6">
              <SidebarTrigger />
              <div className="flex-1" />
              {(activeTab === "all-users" || activeTab === "users" || activeTab === "overview") && (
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
          
          <main className={cn(
            "flex-1 p-4 lg:p-6 transition-all duration-300",
            state === "expanded" ? "lg:pl-72" : "lg:pl-16"
          )}>
            {getActiveComponent()}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}

function OverviewContent({ searchTerm, filterRole }: { searchTerm: string; filterRole: string }) {
  const stats = [
    {
      title: "Total Users",
      value: "1,247",
      description: "Active platform users",
      icon: Users,
      trend: "+12.5%"
    },
    {
      title: "Active Coaches",
      value: "423",
      description: "Verified coaching profiles",
      icon: UserCheck,
      trend: "+8.2%"
    },
    {
      title: "Athletes",
      value: "782",
      description: "Registered athletes",
      icon: Users,
      trend: "+15.3%"
    },
    {
      title: "Pending Reports",
      value: "23",
      description: "Awaiting review",
      icon: FileText,
      trend: "-2.1%"
    }
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1>Admin Dashboard</h1>
        <p>Manage your Coachable platform from this central hub.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat, index) => (
          <Card key={index}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
              <stat.icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              <p className="text-xs text-muted-foreground">
                {stat.description}
              </p>
              <div className="flex items-center gap-1 mt-1">
                <Badge 
                  variant={stat.trend.startsWith('+') ? 'default' : 'destructive'}
                  className="text-xs"
                >
                  {stat.trend}
                </Badge>
                <span className="text-xs text-muted-foreground">from last month</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>Latest user actions and system events</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                { action: "New coach registration", user: "Sarah Johnson", time: "2 minutes ago" },
                { action: "Report submitted", user: "Mike Chen", time: "15 minutes ago" },
                { action: "Payment processed", user: "Emma Davis", time: "1 hour ago" },
                { action: "Profile updated", user: "Alex Thompson", time: "2 hours ago" }
              ].map((activity, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium">{activity.action}</p>
                    <p className="text-xs text-muted-foreground">{activity.user}</p>
                  </div>
                  <span className="text-xs text-muted-foreground">{activity.time}</span>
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
                { metric: "Database Performance", value: "98.5%", status: "excellent" },
                { metric: "User Satisfaction", value: "4.8/5", status: "excellent" },
                { metric: "System Uptime", value: "99.9%", status: "excellent" }
              ].map((metric, index) => (
                <div key={index} className="flex items-center justify-between">
                  <span className="text-sm">{metric.metric}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium">{metric.value}</span>
                    <div className={`h-2 w-2 rounded-full ${
                      metric.status === 'excellent' ? 'bg-green-500' : 
                      metric.status === 'good' ? 'bg-yellow-500' : 'bg-red-500'
                    }`} />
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