import { useState, useEffect } from "react";
import { Search, Filter, Plus, MoreHorizontal, Edit, Trash2, ArrowLeft, Calendar } from "lucide-react";
import { Button } from "./ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "./ui/dropdown-menu";

interface PromotionalCoupon {
  id: string;
  name: string;
  couponCode: string;
  description: string;
  startsAt: string;
  expiresAt: string;
  usageLimit: number;
  limitUsed: number;
  userType: "COACH" | "ATHLETE" | "AGENT" | "ALL";
  active: boolean;
  createdAt: string;
}

export function PromotionalCoupons() {
  const [coupons, setCoupons] = useState<PromotionalCoupon[]>([]);
  const [filteredCoupons, setFilteredCoupons] = useState<PromotionalCoupon[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentView, setCurrentView] = useState<"list" | "create" | "edit">("list");
  const [editingCoupon, setEditingCoupon] = useState<PromotionalCoupon | null>(null);

  // Filter states
  const [searchName, setSearchName] = useState("");
  const [searchCouponCode, setSearchCouponCode] = useState("");
  const [selectedUserType, setSelectedUserType] = useState<string>("all");
  const [selectedStatus, setSelectedStatus] = useState<string>("all");
  const [minUsageLimit, setMinUsageLimit] = useState("");
  const [maxUsageLimit, setMaxUsageLimit] = useState("");

  // Form states
  const [formData, setFormData] = useState({
    name: "",
    couponCode: "",
    description: "",
    startsAt: "",
    expiresAt: "",
    usageLimit: "",
    userType: ""
  });

  // Mock coupon data
  const mockCoupons: PromotionalCoupon[] = [
    {
      id: "1",
      name: "365 Day Free Subscription",
      couponCode: "365Free",
      description: "365 Days Free",
      startsAt: "2024-01-01",
      expiresAt: "2026-03-25",
      usageLimit: 1000,
      limitUsed: 7,
      userType: "ALL",
      active: true,
      createdAt: "2024-01-01"
    },
    {
      id: "2",
      name: "90 Days Free",
      couponCode: "90DayFree",
      description: "90 Days Free",
      startsAt: "2024-01-01",
      expiresAt: "2025-03-16",
      usageLimit: 1000,
      limitUsed: 33,
      userType: "COACH",
      active: true,
      createdAt: "2024-01-01"
    },
    {
      id: "3",
      name: "90 Days Free",
      couponCode: "90Days",
      description: "90 Days Free",
      startsAt: "2024-01-01",
      expiresAt: "2027-05-15",
      usageLimit: 1000,
      limitUsed: 11,
      userType: "ATHLETE",
      active: true,
      createdAt: "2024-01-01"
    },
    {
      id: "4",
      name: "Briarwood Christian",
      couponCode: "BC365",
      description: "365 Days Free",
      startsAt: "2024-01-01",
      expiresAt: "2025-06-25",
      usageLimit: 5,
      limitUsed: 1,
      userType: "COACH",
      active: true,
      createdAt: "2024-01-01"
    },
    {
      id: "5",
      name: "Lanier HS",
      couponCode: "LHS1YF",
      description: "1 Year Free Coachable Coupon",
      startsAt: "2024-01-01",
      expiresAt: "2025-11-30",
      usageLimit: 40,
      limitUsed: 8,
      userType: "COACH",
      active: true,
      createdAt: "2024-01-01"
    },
    {
      id: "6",
      name: "Life Time Membership",
      couponCode: "LifeTime",
      description: "LifeTime Membership",
      startsAt: "2024-01-01",
      expiresAt: "2027-05-06",
      usageLimit: 20,
      limitUsed: 0,
      userType: "ALL",
      active: false,
      createdAt: "2024-01-01"
    }
  ];

  // Simulate API call to fetch coupons
  useEffect(() => {
    const fetchCoupons = async () => {
      setIsLoading(true);
      try {
        // Simulate API call - replace with real API endpoint
        // const response = await fetch("host/api/v1/promotional-coupons", {
        //   headers: { Authorization: `Bearer ${localStorage.getItem("authToken")}` }
        // });
        
        // Mock data for demonstration
        await new Promise(resolve => setTimeout(resolve, 800));
        
        setCoupons(mockCoupons);
        setFilteredCoupons(mockCoupons);
      } catch (error) {
        console.error("Failed to fetch coupons:", error);
      } finally {
        setIsLoading(false);
      }
    };

    if (currentView === "list") {
      fetchCoupons();
    }
  }, [currentView]);

  // Apply filters
  useEffect(() => {
    let filtered = [...coupons];

    // Name search
    if (searchName) {
      filtered = filtered.filter(coupon => 
        coupon.name.toLowerCase().includes(searchName.toLowerCase())
      );
    }

    // Coupon code search
    if (searchCouponCode) {
      filtered = filtered.filter(coupon => 
        coupon.couponCode.toLowerCase().includes(searchCouponCode.toLowerCase())
      );
    }

    // User type filter
    if (selectedUserType !== "all") {
      filtered = filtered.filter(coupon => coupon.userType === selectedUserType);
    }

    // Status filter
    if (selectedStatus !== "all") {
      const now = new Date();
      if (selectedStatus === "active") {
        filtered = filtered.filter(coupon => coupon.active && new Date(coupon.expiresAt) > now);
      } else if (selectedStatus === "expired") {
        filtered = filtered.filter(coupon => new Date(coupon.expiresAt) <= now);
      } else if (selectedStatus === "disabled") {
        filtered = filtered.filter(coupon => !coupon.active);
      }
    }

    // Usage limit filter
    if (minUsageLimit) {
      filtered = filtered.filter(coupon => coupon.usageLimit >= parseInt(minUsageLimit));
    }
    if (maxUsageLimit) {
      filtered = filtered.filter(coupon => coupon.usageLimit <= parseInt(maxUsageLimit));
    }

    setFilteredCoupons(filtered);
  }, [coupons, searchName, searchCouponCode, selectedUserType, selectedStatus, minUsageLimit, maxUsageLimit]);

  const clearFilters = () => {
    setSearchName("");
    setSearchCouponCode("");
    setSelectedUserType("all");
    setSelectedStatus("all");
    setMinUsageLimit("");
    setMaxUsageLimit("");
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      // Simulate API call to create/update coupon
      // const response = await fetch(`host/api/v1/promotional-coupons${editingCoupon ? `/${editingCoupon.id}` : ''}`, {
      //   method: editingCoupon ? 'PUT' : 'POST',
      //   headers: {
      //     'Content-Type': 'application/json',
      //     Authorization: `Bearer ${localStorage.getItem("authToken")}`
      //   },
      //   body: JSON.stringify(formData)
      // });

      // Mock success
      console.log(editingCoupon ? "Updating coupon:" : "Creating coupon:", formData);
      
      // Reset form and go back to list
      setFormData({
        name: "",
        couponCode: "",
        description: "",
        startsAt: "",
        expiresAt: "",
        usageLimit: "",
        userType: ""
      });
      setEditingCoupon(null);
      setCurrentView("list");
    } catch (error) {
      console.error("Failed to save coupon:", error);
    }
  };

  const handleEdit = (coupon: PromotionalCoupon) => {
    setEditingCoupon(coupon);
    setFormData({
      name: coupon.name,
      couponCode: coupon.couponCode,
      description: coupon.description,
      startsAt: coupon.startsAt,
      expiresAt: coupon.expiresAt,
      usageLimit: coupon.usageLimit.toString(),
      userType: coupon.userType
    });
    setCurrentView("edit");
  };

  const handleDelete = async (id: string) => {
    try {
      // Simulate API call to delete coupon
      // await fetch(`host/api/v1/promotional-coupons/${id}`, {
      //   method: 'DELETE',
      //   headers: { Authorization: `Bearer ${localStorage.getItem("authToken")}` }
      // });

      // Mock deletion
      setCoupons(prev => prev.filter(coupon => coupon.id !== id));
      console.log("Deleted coupon:", id);
    } catch (error) {
      console.error("Failed to delete coupon:", error);
    }
  };

  const getCouponStatus = (coupon: PromotionalCoupon) => {
    if (!coupon.active) return { status: "Disabled", variant: "secondary" as const };
    
    const now = new Date();
    const expiresAt = new Date(coupon.expiresAt);
    const startsAt = new Date(coupon.startsAt);
    
    if (now > expiresAt) return { status: "Expired", variant: "destructive" as const };
    if (now < startsAt) return { status: "Scheduled", variant: "outline" as const };
    if (coupon.limitUsed >= coupon.usageLimit) return { status: "Used Up", variant: "secondary" as const };
    
    return { status: "Active", variant: "default" as const };
  };

  if (currentView === "create" || currentView === "edit") {
    return (
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Button 
            variant="ghost" 
            size="sm"
            onClick={() => {
              setCurrentView("list");
              setEditingCoupon(null);
              setFormData({
                name: "",
                couponCode: "",
                description: "",
                startsAt: "",
                expiresAt: "",
                usageLimit: "",
                userType: ""
              });
            }}
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to List
          </Button>
          <div>
            <h1>Create new</h1>
            <p className="text-muted-foreground">
              {currentView === "edit" ? "Update coupon details" : "Add a new promotional coupon"}
            </p>
          </div>
        </div>

        {/* Create/Edit Form */}
        <Card>
          <CardHeader>
            <CardTitle>{currentView === "edit" ? "Edit Coupon" : "Create new"}</CardTitle>
            <CardDescription>
              Fill in the details for the promotional coupon
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleFormSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="name">Name</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="Enter coupon name"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="couponCode">Coupon code</Label>
                <Input
                  id="couponCode"
                  value={formData.couponCode}
                  onChange={(e) => setFormData(prev => ({ ...prev, couponCode: e.target.value }))}
                  placeholder="Enter coupon code"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Enter description"
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="startsAt">Starts_at</Label>
                  <div className="relative">
                    <Input
                      id="startsAt"
                      type="date"
                      value={formData.startsAt}
                      onChange={(e) => setFormData(prev => ({ ...prev, startsAt: e.target.value }))}
                      required
                    />
                    <Calendar className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="expiresAt">Expires_at</Label>
                  <div className="relative">
                    <Input
                      id="expiresAt"
                      type="date"
                      value={formData.expiresAt}
                      onChange={(e) => setFormData(prev => ({ ...prev, expiresAt: e.target.value }))}
                      required
                    />
                    <Calendar className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="usageLimit">Usage Limit</Label>
                <Input
                  id="usageLimit"
                  type="number"
                  min="1"
                  value={formData.usageLimit}
                  onChange={(e) => setFormData(prev => ({ ...prev, usageLimit: e.target.value }))}
                  placeholder="Enter usage limit"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="userType">User Type</Label>
                <Select 
                  value={formData.userType} 
                  onValueChange={(value) => setFormData(prev => ({ ...prev, userType: value }))}
                  required
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select User Type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">All Users</SelectItem>
                    <SelectItem value="COACH">Coach</SelectItem>
                    <SelectItem value="ATHLETE">Athlete</SelectItem>
                    <SelectItem value="AGENT">Agent</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex gap-4 pt-4">
                <Button type="submit">
                  Save
                </Button>
                <Button 
                  type="button" 
                  variant="outline"
                  onClick={() => {
                    setCurrentView("list");
                    setEditingCoupon(null);
                  }}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="space-y-4">
          <div className="h-8 bg-muted animate-pulse rounded" />
          <div className="h-4 bg-muted animate-pulse rounded w-1/3" />
          <div className="space-y-2">
            {Array.from({ length: 10 }, (_, i) => (
              <div key={i} className="h-12 bg-muted animate-pulse rounded" />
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
          <h1>Promotional Coupons</h1>
          <p className="text-muted-foreground">
            Manage promotional coupons and discount codes
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <Filter className="h-4 w-4 mr-2" />
            Filter
          </Button>
          <Button onClick={() => setCurrentView("create")}>
            <Plus className="h-4 w-4 mr-2" />
            Create new
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Coupon List</CardTitle>
              <CardDescription>
                Filter and search through all promotional coupons
              </CardDescription>
            </div>
            <Button variant="outline" onClick={clearFilters}>
              Clear Filters
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4 mb-6">
            <div>
              <label className="text-sm mb-2 block">Coupon Name</label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search name..."
                  value={searchName}
                  onChange={(e) => setSearchName(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            <div>
              <label className="text-sm mb-2 block">Coupon Code</label>
              <Input
                placeholder="Search code..."
                value={searchCouponCode}
                onChange={(e) => setSearchCouponCode(e.target.value)}
              />
            </div>

            <div>
              <label className="text-sm mb-2 block">User Type</label>
              <Select value={selectedUserType} onValueChange={setSelectedUserType}>
                <SelectTrigger>
                  <SelectValue placeholder="All Types" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="ALL">All Users</SelectItem>
                  <SelectItem value="COACH">Coach</SelectItem>
                  <SelectItem value="ATHLETE">Athlete</SelectItem>
                  <SelectItem value="AGENT">Agent</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm mb-2 block">Status</label>
              <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                <SelectTrigger>
                  <SelectValue placeholder="All Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="expired">Expired</SelectItem>
                  <SelectItem value="disabled">Disabled</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm mb-2 block">Min Usage Limit</label>
              <Input
                type="number"
                placeholder="Min limit"
                value={minUsageLimit}
                onChange={(e) => setMinUsageLimit(e.target.value)}
              />
            </div>

            <div>
              <label className="text-sm mb-2 block">Max Usage Limit</label>
              <Input
                type="number"
                placeholder="Max limit"
                value={maxUsageLimit}
                onChange={(e) => setMaxUsageLimit(e.target.value)}
              />
            </div>
          </div>

          {/* Results Count */}
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm text-muted-foreground">
              Showing {filteredCoupons.length} of {coupons.length} coupons
            </p>
          </div>

          {/* Coupons Table */}
          <div className="border rounded-lg">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Coupon Code</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Expires At</TableHead>
                  <TableHead>Limit Used</TableHead>
                  <TableHead>Usage Limit</TableHead>
                  <TableHead>User Type</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="w-[50px]">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredCoupons.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} className="text-center py-8">
                      <div className="text-muted-foreground">
                        <Search className="h-8 w-8 mx-auto mb-2 opacity-50" />
                        <p>No coupons found matching your filters</p>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredCoupons.map((coupon) => {
                    const status = getCouponStatus(coupon);
                    return (
                      <TableRow key={coupon.id}>
                        <TableCell>{coupon.name}</TableCell>
                        <TableCell className="font-mono text-sm">{coupon.couponCode}</TableCell>
                        <TableCell>
                          <div className="max-w-[200px] truncate" title={coupon.description}>
                            {coupon.description}
                          </div>
                        </TableCell>
                        <TableCell>{coupon.expiresAt}</TableCell>
                        <TableCell>{coupon.limitUsed}</TableCell>
                        <TableCell>{coupon.usageLimit}</TableCell>
                        <TableCell>
                          <Badge 
                            variant={
                              coupon.userType === "ALL" ? "default" : 
                              coupon.userType === "COACH" ? "secondary" : 
                              coupon.userType === "ATHLETE" ? "outline" : "destructive"
                            }
                          >
                            {coupon.userType}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant={status.variant}>
                            {status.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="sm">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => handleEdit(coupon)}>
                                <Edit className="h-4 w-4 mr-2" />
                                Edit Coupon
                              </DropdownMenuItem>
                              <DropdownMenuItem>
                                View Usage History
                              </DropdownMenuItem>
                              <DropdownMenuItem 
                                onClick={() => handleDelete(coupon.id)}
                                className="text-destructive"
                              >
                                <Trash2 className="h-4 w-4 mr-2" />
                                Delete Coupon
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}