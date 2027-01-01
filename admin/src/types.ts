export type PlanKey = "starter" | "growth" | "enterprise";
export type BillingCycle = "monthly" | "annual";
export type SubscriptionStatus = "active" | "trialing" | "past_due" | "canceled";

export interface AdminUser {
  email: string;
  name: string;
  role: "superadmin";
}

export interface PlanInfo {
  key: PlanKey;
  name: string;
  monthlyPrice: number;
  annualMonthlyPrice: number;
  defaultMaxMembers: number;
  tagline: string;
  features: string[];
}

export interface OverviewResponse {
  summary: {
    totalOrganizations: number;
    activeSubscriptions: number;
    totalMembers: number;
    activeMembers: number;
    totalTasks: number;
    completedTasks: number;
    overdueTasks: number;
    pendingApprovals: number;
    pendingInvitations: number;
    completionRate: number;
    mrr: number;
    arr: number;
  };
  planCounts: Record<PlanKey, number>;
  plans: PlanInfo[];
  recentOrganizations: Array<{
    _id: string;
    name: string;
    slug: string;
    plan: PlanKey;
    planName: string;
    subscriptionStatus: SubscriptionStatus;
    monthlyValue: number;
    memberCount: number;
    taskCount: number;
    createdAt: string;
  }>;
  recentLogs: Array<{
    _id: string;
    actorName: string;
    actorRole: string;
    action: string;
    entityType: string;
    entityLabel: string;
    details: string;
    createdAt: string;
  }>;
}

export interface AdminOrganization {
  _id: string;
  name: string;
  slug: string;
  industry: string;
  plan: PlanKey;
  planName: string;
  billingCycle: BillingCycle;
  subscriptionStatus: SubscriptionStatus;
  monthlyValue: number;
  maxMembers: number;
  inviteCode: string;
  memberCount: number;
  activeMemberCount: number;
  taskCount: number;
  completedTaskCount: number;
  pendingApprovalCount: number;
  owner: { name: string; email: string } | null;
  createdAt: string;
}

export interface AdminMember {
  _id: string;
  username: string;
  fullName: string;
  email: string;
  role: string;
  jobTitle: string;
  avatarColor?: string;
  isActive: boolean;
  organizationId: string;
  organizationName: string;
  organizationSlug: string;
  organizationPlan: PlanKey;
  lastLoginAt?: string | null;
  createdAt: string;
}

export interface AdminTask {
  _id: string;
  taskKey: string;
  title: string;
  status: string;
  priority: string;
  dueDate: string;
  assignedToName: string;
  createdByName: string;
  organizationId: string;
  organizationName: string;
  organizationSlug: string;
  pendingAction: string | null;
  subtasksCount: number;
  commentsCount: number;
  createdAt: string;
}

export interface BillingResponse {
  summary: {
    mrr: number;
    arr: number;
    paidOrganizations: number;
    totalOrganizations: number;
    averageRevenuePerOrg: number;
    planRevenue: Record<PlanKey, number>;
    planCounts: Record<PlanKey, number>;
  };
  plans: PlanInfo[];
  subscriptions: Array<{
    organizationId: string;
    name: string;
    slug: string;
    plan: PlanKey;
    planName: string;
    billingCycle: BillingCycle;
    subscriptionStatus: SubscriptionStatus;
    monthlyPrice: number;
    annualTotal: number;
    activeMembers: number;
    maxMembers: number;
    nextRenewalAt: string;
    createdAt: string;
  }>;
}
