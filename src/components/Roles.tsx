import React, { useState, useEffect } from "react";
import { Shield, Users, Crown, UserCheck, Settings } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { ApiResponse } from "../types/common";
import { ApiError, usersApi } from "../utils/api";
import { toast } from "sonner";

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
  const [error, setError] = useState<string | null>(null);

  // Initial load
  useEffect(() => {
    loadRoles()
  }, []);

   // Load stats
   const loadRoles = async (page = 1) => {
    try {
      setIsLoading(true);
      setError(null);
      
      const params = {
        page,
        limit: 10,
      };

      const response: ApiResponse = await usersApi.getUserRoles(params);
      
      if (response.success) {
        setRoles(response.data.roles || []);
      } else if ((response as any).isOffline) {
        setRoles([]);
      } else {
        throw new Error(response.message || 'Failed to load user roles');
      }
    } catch (err) {
      const errorMessage = err instanceof ApiError 
        ? `${err.message} (${err.status})` 
        : 'Failed to load user roles';
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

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
      case "AGENT":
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
                  <CardTitle className="text-lg">{role.name}</CardTitle>
                </div>
                <Badge 
                  variant="outline"
                  className={getRoleBadgeColor(role.name)}
                >
                  {'Active'}
                </Badge>
              </div>
              <CardDescription className="text-sm">
                {role.description}
              </CardDescription>
            </CardHeader>
            
            <CardContent>
              <div className="space-y-4">
                {/* User Count */}
                {/* <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Users:</span>
                  <Badge variant="secondary">{role.userCount.toLocaleString()}</Badge>
                </div> */}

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
                  Created: {'NA'}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Summary Stats */}
      {/* <Card>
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
      </Card> */}
    </div>
  );
}