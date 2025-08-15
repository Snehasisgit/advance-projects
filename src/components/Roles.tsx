import { useState, useEffect } from "react";
import { Shield, Users, Crown, UserCheck, Settings } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";

interface Role {
  id: string;
  name: string;
  displayName: string;
  description: string;
  userCount: number;
  permissions: string[];
  isActive: boolean;
  createdAt: string;
}

export function Roles() {
  const [roles, setRoles] = useState<Role[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Mock roles data
  const mockRoles: Role[] = [
    {
      id: "1",
      name: "SUPER_ADMIN",
      displayName: "Super Administrator",
      description: "Full system access with all administrative privileges",
      userCount: 2,
      permissions: ["READ_ALL", "WRITE_ALL", "DELETE_ALL", "MANAGE_USERS", "MANAGE_ROLES", "MANAGE_SYSTEM"],
      isActive: true,
      createdAt: "2024-01-01T00:00:00Z"
    },
    {
      id: "2",
      name: "ADMIN",
      displayName: "Administrator",
      description: "Administrative access to manage users and content",
      userCount: 5,
      permissions: ["READ_ALL", "WRITE_ALL", "MANAGE_USERS", "MANAGE_CONTENT"],
      isActive: true,
      createdAt: "2024-01-01T00:00:00Z"
    },
    {
      id: "3",
      name: "COACH",
      displayName: "Coach",
      description: "Professional coaches who provide training and guidance",
      userCount: 247,
      permissions: ["READ_PROFILE", "WRITE_PROFILE", "MANAGE_SESSIONS", "VIEW_ATHLETES"],
      isActive: true,
      createdAt: "2024-01-01T00:00:00Z"
    },
    {
      id: "4",
      name: "ATHLETE",
      displayName: "Athlete",
      description: "Athletes who receive coaching and training",
      userCount: 1523,
      permissions: ["READ_PROFILE", "WRITE_PROFILE", "BOOK_SESSIONS", "VIEW_COACHES"],
      isActive: true,
      createdAt: "2024-01-01T00:00:00Z"
    },
    {
      id: "5",
      name: "SALES_AGENT",
      displayName: "Sales Agent",
      description: "Sales representatives who manage customer relationships",
      userCount: 12,
      permissions: ["READ_CUSTOMERS", "MANAGE_SALES", "VIEW_REPORTS"],
      isActive: true,
      createdAt: "2024-01-01T00:00:00Z"
    },
    {
      id: "6",
      name: "MODERATOR",
      displayName: "Moderator",
      description: "Content moderators who review and manage platform content",
      userCount: 8,
      permissions: ["READ_CONTENT", "MODERATE_CONTENT", "MANAGE_REPORTS"],
      isActive: true,
      createdAt: "2024-01-01T00:00:00Z"
    }
  ];

  // Simulate API call to fetch roles
  useEffect(() => {
    const fetchRoles = async () => {
      setIsLoading(true);
      try {
        // Simulate API call - replace with real API endpoint
        // const response = await fetch("host/api/v1/roles", {
        //   headers: { Authorization: `Bearer ${localStorage.getItem("authToken")}` }
        // });
        
        // Mock data for demonstration
        await new Promise(resolve => setTimeout(resolve, 800));
        
        setRoles(mockRoles);
      } catch (error) {
        console.error("Failed to fetch roles:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchRoles();
  }, []);

  const getRoleIcon = (roleName: string) => {
    switch (roleName) {
      case "SUPER_ADMIN":
        return <Crown className="h-5 w-5 text-yellow-500" />;
      case "ADMIN":
        return <Shield className="h-5 w-5 text-red-500" />;
      case "COACH":
        return <UserCheck className="h-5 w-5 text-blue-500" />;
      case "ATHLETE":
        return <Users className="h-5 w-5 text-green-500" />;
      case "SALES_AGENT":
        return <Settings className="h-5 w-5 text-purple-500" />;
      case "MODERATOR":
        return <Shield className="h-5 w-5 text-orange-500" />;
      default:
        return <Users className="h-5 w-5 text-gray-500" />;
    }
  };

  const getRoleBadgeColor = (roleName: string) => {
    switch (roleName) {
      case "SUPER_ADMIN":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "ADMIN":
        return "bg-red-100 text-red-800 border-red-200";
      case "COACH":
        return "bg-blue-100 text-blue-800 border-blue-200";
      case "ATHLETE":
        return "bg-green-100 text-green-800 border-green-200";
      case "SALES_AGENT":
        return "bg-purple-100 text-purple-800 border-purple-200";
      case "MODERATOR":
        return "bg-orange-100 text-orange-800 border-orange-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="space-y-4">
          <div className="h-8 bg-muted animate-pulse rounded" />
          <div className="h-4 bg-muted animate-pulse rounded w-1/3" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }, (_, i) => (
              <div key={i} className="h-48 bg-muted animate-pulse rounded" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1>System Roles</h1>
            <Badge variant="secondary" className="rounded-full">
              {roles.length}
            </Badge>
          </div>
          <p className="text-muted-foreground">
            View all roles and their permissions in the Coachable system (Read-only)
          </p>
        </div>
      </div>

      {/* Roles Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {roles.map((role) => (
          <Card key={role.id} className="relative">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {getRoleIcon(role.name)}
                  <CardTitle className="text-lg">{role.displayName}</CardTitle>
                </div>
                <Badge 
                  variant="outline"
                  className={getRoleBadgeColor(role.name)}
                >
                  {role.isActive ? 'Active' : 'Inactive'}
                </Badge>
              </div>
              <CardDescription className="text-sm">
                {role.description}
              </CardDescription>
            </CardHeader>
            
            <CardContent>
              <div className="space-y-4">
                {/* User Count */}
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Users:</span>
                  <Badge variant="secondary">{role.userCount.toLocaleString()}</Badge>
                </div>

                {/* Permissions */}
                <div>
                  <p className="text-sm mb-2 text-muted-foreground">Permissions:</p>
                  <div className="flex flex-wrap gap-1">
                    {role.permissions.slice(0, 3).map((permission) => (
                      <Badge
                        key={permission}
                        variant="outline"
                        className="text-xs"
                      >
                        {permission.replace('_', ' ').toLowerCase()}
                      </Badge>
                    ))}
                    {role.permissions.length > 3 && (
                      <Badge variant="outline" className="text-xs">
                        +{role.permissions.length - 3} more
                      </Badge>
                    )}
                  </div>
                </div>

                {/* Created Date */}
                <div className="text-xs text-muted-foreground">
                  Created: {new Date(role.createdAt).toLocaleDateString()}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Summary Stats */}
      <Card>
        <CardHeader>
          <CardTitle>Role Statistics</CardTitle>
          <CardDescription>
            Overview of role distribution across the Coachable platform
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">
                {roles.filter(r => r.name === 'COACH').reduce((sum, r) => sum + r.userCount, 0)}
              </div>
              <div className="text-sm text-muted-foreground">Coaches</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">
                {roles.filter(r => r.name === 'ATHLETE').reduce((sum, r) => sum + r.userCount, 0)}
              </div>
              <div className="text-sm text-muted-foreground">Athletes</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-red-600">
                {roles.filter(r => r.name.includes('ADMIN')).reduce((sum, r) => sum + r.userCount, 0)}
              </div>
              <div className="text-sm text-muted-foreground">Administrators</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">
                {roles.reduce((sum, r) => sum + r.userCount, 0)}
              </div>
              <div className="text-sm text-muted-foreground">Total Users</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}