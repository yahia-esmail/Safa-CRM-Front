export const COMPANY_STAGES = [
  "LeadOpportunity",
  "Qualification",
  "Demo",
  "FollowUp",
  "Proposal",
  "Negotiation",
  "ClosedWon",
  "ClosedLost",
] as const;
export type CompanyStage = (typeof COMPANY_STAGES)[number];

export const LEAD_SOURCES = [
  "Facebook",
  "LinkedIn",
  "Referral",
  "Website",
  "Cold",
  "Exhibition",
  "WhatsApp",
  "Other",
] as const;

export const ACCOUNT_TYPES = ["New", "Existing"] as const;
export const LEAD_STATUSES = ["Reached", "UnReached"] as const;
export const ACTIVITY_TYPES = ["ColdCall", "Meeting", "WhatsAppFollowUp", "Email", "Task"] as const;
export const SALE_ORDER_TYPES = ["New", "Renewal", "Upgrade"] as const;
export const ORDER_STATUSES = ["Draft", "Confirmed", "Cancelled"] as const;
export const PAYMENT_METHODS = ["Cash", "Online", "Transfer"] as const;
export const ROLES = ["Admin", "Sales"] as const;

export const STAGE_COLORS: Record<CompanyStage, string> = {
  LeadOpportunity: "bg-muted text-muted-foreground",
  Qualification: "bg-accent/15 text-accent",
  Demo: "bg-primary/15 text-primary",
  FollowUp: "bg-warning/15 text-warning",
  Proposal: "bg-primary/20 text-primary",
  Negotiation: "bg-warning/20 text-warning",
  ClosedWon: "bg-success/15 text-success",
  ClosedLost: "bg-destructive/15 text-destructive",
};
