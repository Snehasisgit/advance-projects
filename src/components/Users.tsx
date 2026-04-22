import { useState, useEffect, useRef } from "react";
import {
  UserPlus, MoreHorizontal, Edit, Trash2, Eye,
  Phone, Mail, MapPin, Calendar, Shield,
  CheckCircle, XCircle, Clock, Download, Upload,
  AlertTriangle,
} from "lucide-react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "./ui/dropdown-menu";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "./ui/dialog";
import { Label } from "./ui/label";
import { Switch } from "./ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Alert, AlertDescription } from "./ui/alert";
import { toast } from "sonner";
import { platformUsersApi } from "../utils/api";

interface User {
  id: string;
  _id?: string;
  name: string;
  email: string;
  phone: string;
  role: "COACH" | "ATHLETE" | "AGENT";
  status: "active" | "inactive" | "pending";
  joinDate?: string;
  createdAt?: string;
  location: string;
  avatar?: string;
  verified: boolean;
  lastActive: string;
  stats?: { sessions?: number; earnings?: number; rating?: number; reviews?: number };
}

interface UsersProps {
  searchTerm: string;
  filterRole: string;
}

const emptyForm = { name: "", email: "", phone: "", role: "", location: "", status: "pending" };

export function Users({ searchTerm, filterRole }: UsersProps) {
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [viewMode, setViewMode] = useState<"table" | "grid">("table");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortBy, setSortBy] = useState("name");

  // Add User dialog
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [isSaving, setIsSaving] = useState(false);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  // Import / Export
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [showImportDialog, setShowImportDialog] = useState(false);
  const [importPreview, setImportPreview] = useState<{ valid: any[]; invalid: { row: number; reason: string }[] } | null>(null);
  const [isImporting, setIsImporting] = useState(false);

  const loadUsers = async () => {
    setIsLoading(true);
    try {
      const res = await platformUsersApi.getAll();
      const raw: User[] = (res.data?.users || []).map((u: any) => ({
        ...u,
        id: u._id || u.id,
        joinDate: u.createdAt ? new Date(u.createdAt).toISOString().split("T")[0] : "",
      }));
      setUsers(raw);
    } catch {
      toast.error("Failed to load users");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { loadUsers(); }, []);

  // ── Filtering & sorting ──────────────────────────────────────────────────
  const filteredUsers = users.filter((u) => {
    const matchSearch =
      u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.phone.includes(searchTerm);
    const matchRole = filterRole === "all" || u.role === filterRole;
    const matchStatus = statusFilter === "all" || u.status === statusFilter;
    return matchSearch && matchRole && matchStatus;
  });

  const sortedUsers = [...filteredUsers].sort((a, b) => {
    if (sortBy === "name") return a.name.localeCompare(b.name);
    if (sortBy === "joinDate") return new Date(b.joinDate || "").getTime() - new Date(a.joinDate || "").getTime();
    if (sortBy === "role") return a.role.localeCompare(b.role);
    if (sortBy === "status") return a.status.localeCompare(b.status);
    return 0;
  });

  // ── Export ────────────────────────────────────────────────────────────────
  const handleExport = () => {
    if (users.length === 0) { toast.error("No users to export"); return; }
    const headers = ["Name", "Email", "Phone", "Role", "Status", "Location", "Verified", "Joined"];
    const rows = users.map((u) => [
      u.name, u.email, u.phone, u.role, u.status,
      u.location || "",
      u.verified ? "Yes" : "No",
      u.joinDate ? new Date(u.joinDate).toLocaleDateString() : "",
    ]);
    const csv = [headers, ...rows].map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `users_${new Date().toISOString().split("T")[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success(`Exported ${users.length} users`);
  };

  // ── Import ────────────────────────────────────────────────────────────────
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.name.endsWith(".csv")) { toast.error("Please upload a CSV file"); return; }
    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = ev.target?.result as string;
      const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);
      if (lines.length < 2) { toast.error("CSV is empty or has no data rows"); return; }
      // skip header row
      const valid: any[] = [];
      const invalid: { row: number; reason: string }[] = [];
      lines.slice(1).forEach((line, idx) => {
        const cols = line.split(",").map((c) => c.replace(/^"|"$/g, "").trim());
        const [name, email, phone, role, location, status] = cols;
        const rowNum = idx + 2;
        if (!name) { invalid.push({ row: rowNum, reason: "Missing name" }); return; }
        if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { invalid.push({ row: rowNum, reason: "Invalid email" }); return; }
        if (!phone) { invalid.push({ row: rowNum, reason: "Missing phone" }); return; }
        const validRoles = ["COACH", "ATHLETE", "AGENT"];
        if (!role || !validRoles.includes(role.toUpperCase())) { invalid.push({ row: rowNum, reason: `Invalid role "${role}" — must be COACH, ATHLETE or AGENT` }); return; }
        valid.push({ name, email, phone, role: role.toUpperCase(), location: location || "", status: status || "pending" });
      });
      setImportPreview({ valid, invalid });
      setShowImportDialog(true);
    };
    reader.readAsText(file);
    // reset so same file can be re-selected
    e.target.value = "";
  };

  const handleConfirmImport = async () => {
    if (!importPreview || importPreview.valid.length === 0) return;
    setIsImporting(true);
    let success = 0, failed = 0;
    for (const u of importPreview.valid) {
      try { await platformUsersApi.create(u); success++; }
      catch { failed++; }
    }
    setIsImporting(false);
    setShowImportDialog(false);
    setImportPreview(null);
    toast.success(`Imported ${success} users${failed > 0 ? `, ${failed} failed` : ""}`);
    loadUsers();
  };

  // ── Validate Add form ─────────────────────────────────────────────────────
  const validateForm = () => {
    const errors: Record<string, string> = {};
    if (!form.name.trim()) errors.name = "Name is required";
    if (!form.email.trim()) errors.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errors.email = "Invalid email";
    if (!form.phone.trim()) errors.phone = "Phone is required";
    if (!form.role) errors.role = "Role is required";
    return errors;
  };

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    const errors = validateForm();
    if (Object.keys(errors).length > 0) { setFormErrors(errors); return; }
    setIsSaving(true);
    try {
      await platformUsersApi.create({
        name: form.name,
        email: form.email,
        phone: form.phone,
        role: form.role,
        location: form.location,
        status: form.status as "active" | "inactive" | "pending",
      });
      toast.success(`${form.name} added successfully`);
      setShowAddDialog(false);
      setForm(emptyForm);
      setFormErrors({});
      loadUsers();
    } catch (err: any) {
      toast.error(err?.message || "Failed to add user");
    } finally {
      setIsSaving(false);
    }
  };

  // ── Actions ───────────────────────────────────────────────────────────────
  const handleUserAction = async (action: string, userId: string) => {
    const user = users.find((u) => u.id === userId);
    try {
      switch (action) {
        case "delete":
          if (!window.confirm(`Delete ${user?.name}?`)) return;
          await platformUsersApi.delete(userId);
          toast.success("User deleted");
          loadUsers();
          break;
        case "activate":
          await platformUsersApi.setStatus(userId, "active");
          toast.success("User activated");
          loadUsers();
          break;
        case "deactivate":
          await platformUsersApi.setStatus(userId, "inactive");
          toast.warning("User deactivated");
          loadUsers();
          break;
        case "edit":
          toast.info("Edit coming soon");
          break;
      }
    } catch {
      toast.error("Action failed");
    }
  };

  // ── Helpers ───────────────────────────────────────────────────────────────
  const getRoleColor = (role: string) => {
    if (role === "COACH") return "bg-blue-100 text-blue-800";
    if (role === "ATHLETE") return "bg-green-100 text-green-800";
    if (role === "AGENT") return "bg-purple-100 text-purple-800";
    return "bg-gray-100 text-gray-800";
  };

  const getStatusIcon = (status: string) => {
    if (status === "active") return <CheckCircle className="h-4 w-4 text-green-500" />;
    if (status === "inactive") return <XCircle className="h-4 w-4 text-red-500" />;
    return <Clock className="h-4 w-4 text-yellow-500" />;
  };

  // ── Stats cards ───────────────────────────────────────────────────────────
  const stats = [
    { title: "Total Users", value: users.length, description: "All registered users", icon: UserPlus },
    { title: "Active", value: users.filter((u) => u.status === "active").length, description: "Currently active", icon: CheckCircle },
    { title: "Coaches", value: users.filter((u) => u.role === "COACH").length, description: "Verified coaches", icon: Shield },
    { title: "Athletes", value: users.filter((u) => u.role === "ATHLETE").length, description: "Registered athletes", icon: UserPlus },
  ];

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i}><CardContent className="p-6"><div className="animate-pulse space-y-2"><div className="h-4 bg-muted rounded w-20" /><div className="h-8 bg-muted rounded w-16" /></div></CardContent></Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1>User Management</h1>
          <p>Manage coaches, athletes, and agents on the platform.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => fileInputRef.current?.click()}>
            <Upload className="h-4 w-4 mr-2" />Import
          </Button>
          <input ref={fileInputRef} type="file" accept=".csv" className="hidden" onChange={handleFileChange} />
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="h-4 w-4 mr-2" />Export
          </Button>
          <Button size="sm" onClick={() => setShowAddDialog(true)}>
            <UserPlus className="h-4 w-4 mr-2" />Add User
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((s, i) => (
          <Card key={i}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{s.title}</CardTitle>
              <s.icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{s.value}</div>
              <p className="text-xs text-muted-foreground">{s.description}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Filters */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-32"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="inactive">Inactive</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
            </SelectContent>
          </Select>
          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger className="w-32"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="name">Name</SelectItem>
              <SelectItem value="joinDate">Join Date</SelectItem>
              <SelectItem value="role">Role</SelectItem>
              <SelectItem value="status">Status</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="flex items-center gap-2">
          <Button variant={viewMode === "table" ? "default" : "outline"} size="sm" onClick={() => setViewMode("table")}>Table</Button>
          <Button variant={viewMode === "grid" ? "default" : "outline"} size="sm" onClick={() => setViewMode("grid")}>Grid</Button>
        </div>
      </div>

      {/* Table / Grid */}
      {viewMode === "table" ? (
        <Card>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>User</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Joined</TableHead>
                <TableHead>Last Active</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sortedUsers.length === 0 ? (
                <TableRow><TableCell colSpan={7} className="text-center py-8 text-muted-foreground">No users found</TableCell></TableRow>
              ) : sortedUsers.map((user) => (
                <TableRow key={user.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar className="h-8 w-8">
                        <AvatarImage src={user.avatar} alt={user.name} />
                        <AvatarFallback>{user.name.split(" ").map((n) => n[0]).join("")}</AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-medium">{user.name}</span>
                          {user.verified && <CheckCircle className="h-4 w-4 text-blue-500" />}
                        </div>
                        <div className="text-sm text-muted-foreground flex items-center gap-1"><Mail className="h-3 w-3" />{user.email}</div>
                        <div className="text-sm text-muted-foreground flex items-center gap-1"><Phone className="h-3 w-3" />{user.phone}</div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell><Badge className={getRoleColor(user.role)}>{user.role}</Badge></TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">{getStatusIcon(user.status)}<span className="capitalize">{user.status}</span></div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1 text-sm text-muted-foreground"><MapPin className="h-3 w-3" />{user.location || "—"}</div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1 text-sm text-muted-foreground">
                      <Calendar className="h-3 w-3" />
                      {user.joinDate ? new Date(user.joinDate).toLocaleDateString() : "—"}
                    </div>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">{user.lastActive}</TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0"><MoreHorizontal className="h-4 w-4" /></Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                        <DropdownMenuItem onClick={() => setSelectedUser(user)}><Eye className="h-4 w-4 mr-2" />View Details</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleUserAction("edit", user.id)}><Edit className="h-4 w-4 mr-2" />Edit User</DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={() => handleUserAction(user.status === "active" ? "deactivate" : "activate", user.id)}>
                          {user.status === "active" ? <><XCircle className="h-4 w-4 mr-2" />Deactivate</> : <><CheckCircle className="h-4 w-4 mr-2" />Activate</>}
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleUserAction("delete", user.id)} className="text-destructive focus:text-destructive">
                          <Trash2 className="h-4 w-4 mr-2" />Delete User
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {sortedUsers.map((user) => (
            <Card key={user.id} className="hover:shadow-md transition-shadow">
              <CardHeader className="pb-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <Avatar className="h-12 w-12">
                      <AvatarImage src={user.avatar} alt={user.name} />
                      <AvatarFallback>{user.name.split(" ").map((n) => n[0]).join("")}</AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{user.name}</span>
                        {user.verified && <CheckCircle className="h-4 w-4 text-blue-500" />}
                      </div>
                      <Badge className={getRoleColor(user.role)}>{user.role}</Badge>
                    </div>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" className="h-8 w-8 p-0"><MoreHorizontal className="h-4 w-4" /></Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => setSelectedUser(user)}><Eye className="h-4 w-4 mr-2" />View Details</DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleUserAction("delete", user.id)} className="text-destructive">
                        <Trash2 className="h-4 w-4 mr-2" />Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="space-y-1 text-sm text-muted-foreground">
                  <div className="flex items-center gap-2"><Mail className="h-4 w-4" />{user.email}</div>
                  <div className="flex items-center gap-2"><Phone className="h-4 w-4" />{user.phone}</div>
                  {user.location && <div className="flex items-center gap-2"><MapPin className="h-4 w-4" />{user.location}</div>}
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">{getStatusIcon(user.status)}<span className="text-sm capitalize">{user.status}</span></div>
                  <span className="text-sm text-muted-foreground">{user.lastActive}</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* ── Add User Dialog ─────────────────────────────────────────────── */}
      <Dialog open={showAddDialog} onOpenChange={(o) => { setShowAddDialog(o); if (!o) { setForm(emptyForm); setFormErrors({}); } }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Add New User</DialogTitle>
            <DialogDescription>Fill in the details to create a new user account.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAddUser} className="space-y-4 pt-2">
            <div className="space-y-1">
              <Label htmlFor="add-name">Full Name *</Label>
              <Input id="add-name" placeholder="John Doe" value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} />
              {formErrors.name && <p className="text-xs text-destructive">{formErrors.name}</p>}
            </div>
            <div className="space-y-1">
              <Label htmlFor="add-email">Email *</Label>
              <Input id="add-email" type="email" placeholder="john@example.com" value={form.email} onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))} />
              {formErrors.email && <p className="text-xs text-destructive">{formErrors.email}</p>}
            </div>
            <div className="space-y-1">
              <Label htmlFor="add-phone">Phone *</Label>
              <Input id="add-phone" placeholder="+1 555 000 0000" value={form.phone} onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))} />
              {formErrors.phone && <p className="text-xs text-destructive">{formErrors.phone}</p>}
            </div>
            <div className="space-y-1">
              <Label>Role *</Label>
              <Select value={form.role} onValueChange={(v) => setForm((p) => ({ ...p, role: v }))}>
                <SelectTrigger><SelectValue placeholder="Select role" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="COACH">Coach</SelectItem>
                  <SelectItem value="ATHLETE">Athlete</SelectItem>
                  <SelectItem value="AGENT">Agent</SelectItem>
                </SelectContent>
              </Select>
              {formErrors.role && <p className="text-xs text-destructive">{formErrors.role}</p>}
            </div>
            <div className="space-y-1">
              <Label htmlFor="add-location">Location</Label>
              <Input id="add-location" placeholder="New York, NY" value={form.location} onChange={(e) => setForm((p) => ({ ...p, location: e.target.value }))} />
            </div>
            <div className="space-y-1">
              <Label>Status</Label>
              <Select value={form.status} onValueChange={(v) => setForm((p) => ({ ...p, status: v }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setShowAddDialog(false)}>Cancel</Button>
              <Button type="submit" disabled={isSaving}>
                {isSaving ? <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />Saving...</> : "Add User"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* ── User Details Dialog ─────────────────────────────────────────── */}
      {selectedUser && (
        <Dialog open={!!selectedUser} onOpenChange={() => setSelectedUser(null)}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>User Details</DialogTitle>
              <DialogDescription>Complete information for {selectedUser.name}</DialogDescription>
            </DialogHeader>
            <Tabs defaultValue="profile" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="profile">Profile</TabsTrigger>
                <TabsTrigger value="stats">Statistics</TabsTrigger>
              </TabsList>
              <TabsContent value="profile" className="space-y-4">
                <div className="flex items-center gap-4">
                  <Avatar className="h-20 w-20">
                    <AvatarImage src={selectedUser.avatar} alt={selectedUser.name} />
                    <AvatarFallback className="text-lg">{selectedUser.name.split(" ").map((n) => n[0]).join("")}</AvatarFallback>
                  </Avatar>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h3 className="text-xl font-semibold">{selectedUser.name}</h3>
                      {selectedUser.verified && <CheckCircle className="h-5 w-5 text-blue-500" />}
                    </div>
                    <Badge className={getRoleColor(selectedUser.role)}>{selectedUser.role}</Badge>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">{getStatusIcon(selectedUser.status)}<span className="capitalize">{selectedUser.status}</span></div>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div><Label>Email</Label><div className="flex items-center gap-2 mt-1"><Mail className="h-4 w-4 text-muted-foreground" />{selectedUser.email}</div></div>
                  <div><Label>Phone</Label><div className="flex items-center gap-2 mt-1"><Phone className="h-4 w-4 text-muted-foreground" />{selectedUser.phone}</div></div>
                  <div><Label>Location</Label><div className="flex items-center gap-2 mt-1"><MapPin className="h-4 w-4 text-muted-foreground" />{selectedUser.location || "—"}</div></div>
                  <div><Label>Joined</Label><div className="flex items-center gap-2 mt-1"><Calendar className="h-4 w-4 text-muted-foreground" />{selectedUser.joinDate ? new Date(selectedUser.joinDate).toLocaleDateString() : "—"}</div></div>
                </div>
              </TabsContent>
              <TabsContent value="stats">
                {selectedUser.stats ? (
                  <div className="grid grid-cols-2 gap-4">
                    {[
                      { label: "Sessions", value: selectedUser.stats.sessions ?? 0 },
                      { label: "Earnings", value: selectedUser.stats.earnings ? `$${selectedUser.stats.earnings.toLocaleString()}` : "N/A" },
                      { label: "Rating", value: selectedUser.stats.rating ? `${selectedUser.stats.rating}★` : "N/A" },
                      { label: "Reviews", value: selectedUser.stats.reviews ?? 0 },
                    ].map((s) => (
                      <Card key={s.label}><CardContent className="p-4 text-center"><div className="text-2xl font-bold">{s.value}</div><div className="text-sm text-muted-foreground">{s.label}</div></CardContent></Card>
                    ))}
                  </div>
                ) : (
                  <p className="text-center text-muted-foreground py-8">No statistics available.</p>
                )}
              </TabsContent>
            </Tabs>
          </DialogContent>
        </Dialog>
      )}
      {/* ── Import Preview Dialog ───────────────────────────────────────── */}
      <Dialog open={showImportDialog} onOpenChange={(o) => { setShowImportDialog(o); if (!o) setImportPreview(null); }}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Import Users — Preview</DialogTitle>
            <DialogDescription>
              Review before importing. Only valid rows will be saved.
            </DialogDescription>
          </DialogHeader>

          {importPreview && (
            <div className="space-y-4">
              {/* Summary */}
              <div className="flex gap-4">
                <div className="flex-1 p-3 bg-green-50 rounded-lg text-center">
                  <div className="text-2xl font-bold text-green-600">{importPreview.valid.length}</div>
                  <div className="text-sm text-green-700">Valid rows</div>
                </div>
                <div className="flex-1 p-3 bg-red-50 rounded-lg text-center">
                  <div className="text-2xl font-bold text-red-600">{importPreview.invalid.length}</div>
                  <div className="text-sm text-red-700">Invalid rows (skipped)</div>
                </div>
              </div>

              {/* Invalid rows warning */}
              {importPreview.invalid.length > 0 && (
                <Alert>
                  <AlertTriangle className="h-4 w-4" />
                  <AlertDescription>
                    <div className="space-y-1">
                      {importPreview.invalid.map((e) => (
                        <div key={e.row} className="text-xs">Row {e.row}: {e.reason}</div>
                      ))}
                    </div>
                  </AlertDescription>
                </Alert>
              )}

              {/* Valid rows preview */}
              {importPreview.valid.length > 0 && (
                <div className="border rounded-lg overflow-hidden">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Phone</TableHead>
                        <TableHead>Role</TableHead>
                        <TableHead>Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {importPreview.valid.slice(0, 10).map((u, i) => (
                        <TableRow key={i}>
                          <TableCell>{u.name}</TableCell>
                          <TableCell>{u.email}</TableCell>
                          <TableCell>{u.phone}</TableCell>
                          <TableCell><Badge className={getRoleColor(u.role)}>{u.role}</Badge></TableCell>
                          <TableCell className="capitalize">{u.status}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                  {importPreview.valid.length > 10 && (
                    <div className="p-3 text-center text-sm text-muted-foreground">
                      Showing 10 of {importPreview.valid.length} valid rows
                    </div>
                  )}
                </div>
              )}

              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => { setShowImportDialog(false); setImportPreview(null); }}>Cancel</Button>
                <Button onClick={handleConfirmImport} disabled={isImporting || importPreview.valid.length === 0}>
                  {isImporting
                    ? <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />Importing...</>
                    : `Import ${importPreview.valid.length} Users`}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
