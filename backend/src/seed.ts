import bcrypt from "bcryptjs";
import { AdminUser } from "./models/AdminUser";
import { Role } from "./models/Role";
import { NotificationSettings } from "./models/NotificationSettings";

export async function seedDatabase() {
  // Seed admin user
  const existing = await AdminUser.findOne({ phoneNumber: "11234567890" });
  if (!existing) {
    await AdminUser.create({
      phoneNumber: "11234567890",
      passwordHash: bcrypt.hashSync("Admin@123", 10),
      name: "Admin User",
      role: "admin",
    });
    console.log("   Seeded admin user (phone: 11234567890, password: Admin@123)");
  }

  // Seed roles
  const roleCount = await Role.countDocuments();
  if (roleCount === 0) {
    await Role.insertMany([
      { name: "SUPER_ADMIN", displayName: "Super Admin", description: "Full platform access", permissions: ["manage_users", "manage_roles", "manage_settings", "view_reports", "manage_payments"], userCount: 1 },
      { name: "ADMIN", displayName: "Admin", description: "Administrative access", permissions: ["manage_users", "view_reports", "manage_settings"], userCount: 3 },
      { name: "COACH", displayName: "Coach", description: "Professional coaches", permissions: ["create_sessions", "view_athletes", "manage_packages"], userCount: 0 },
      { name: "ATHLETE", displayName: "Athlete", description: "Athletes on the platform", permissions: ["view_coaches", "book_sessions", "submit_videos"], userCount: 0 },
      { name: "SALES_AGENT", displayName: "Sales Agent", description: "Referral agents", permissions: ["refer_users", "view_commissions"], userCount: 0 },
      { name: "MODERATOR", displayName: "Moderator", description: "Content moderators", permissions: ["view_reports", "manage_content", "warn_users"], userCount: 0 },
    ]);
    console.log("   Seeded roles");
  }

  // Seed notification defaults
  const notifCount = await NotificationSettings.countDocuments();
  if (notifCount === 0) {
    await NotificationSettings.insertMany([
      { userType: "coach", settings: { newMessages: true, newSubscriptionSold: true, newPackageSold: true, newVideoSubmitted: true } },
      { userType: "athlete", settings: { newMessages: true, critiqueReceived: true, packageSubscriptionCreated: false, promotionalMessages: true } },
    ]);
    console.log("   Seeded notification defaults");
  }
}
