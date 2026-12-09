export type FeatureIconKey = "ai" | "track" | "verify" | "customers";

export interface BrandFeatureItem {
  id: string;
  title: string;
  description: string;
  icon: FeatureIconKey;
}

export interface HowItWorksStep {
  step: number;
  title: string;
  description: string;
}

export interface PricingPlan {
  id: string;
  name: string;
  pricePkr: string;
  period: string;
  description: string;
  highlighted?: boolean;
  badge?: string;
  ctaLabel: string;
  features: string[];
}

export interface PreviewOrderRow {
  orderNo: string;
  customer: string;
  amount: string;
  status: "Delivered" | "Shipped" | "Pending";
}

export const BRAND_FEATURES: BrandFeatureItem[] = [
  {
    id: "ai-capture",
    title: "AI-Powered Order Capture",
    description:
      "Paste a Roman Urdu or English WhatsApp chat and get a clean, editable order draft in seconds.",
    icon: "ai",
  },
  {
    id: "track-orders",
    title: "Track Orders Easily",
    description:
      "Search, filter, and update every COD shipment from Pending to Delivered and Paid in one calm list.",
    icon: "track",
  },
  {
    id: "verify-payments",
    title: "Verify Courier Payments",
    description:
      "Upload any courier settlement CSV to spot matched payouts, missing parcels, and amount mismatches.",
    icon: "verify",
  },
  {
    id: "manage-customers",
    title: "Manage Customers",
    description:
      "Automatically normalize Pakistani phone numbers and keep customer order and return history handy.",
    icon: "customers",
  },
];

export const HOW_IT_WORKS_STEPS: HowItWorksStep[] = [
  {
    step: 1,
    title: "Paste the chat",
    description:
      "Drop a customer's WhatsApp or Instagram message into CODSync instead of copying fields by hand.",
  },
  {
    step: 2,
    title: "Review the order",
    description:
      "Check the AI-extracted name, phone, address, and COD amount. Nothing is saved until you confirm.",
  },
  {
    step: 3,
    title: "Verify the payment",
    description:
      "Upload your courier settlement CSV to reconcile payouts and mark matched orders as Paid in one click.",
  },
];

export const PRICING_PLANS: PricingPlan[] = [
  {
    id: "free",
    name: "Free",
    pricePkr: "PKR 0",
    period: "forever",
    description: "For new sellers getting started with organized COD tracking.",
    ctaLabel: "Get started free",
    features: [
      "Up to 100 orders per month",
      "15 AI chat extractions per day",
      "CSV order import (up to 200 rows)",
      "Courier settlement reconciliation",
    ],
  },
  {
    id: "basic",
    name: "Basic",
    pricePkr: "PKR 1,500",
    period: "per month",
    description: "Built for growing Instagram and WhatsApp stores in Pakistan.",
    highlighted: true,
    badge: "Most Popular",
    ctaLabel: "Start Basic plan",
    features: [
      "Up to 1,000 orders per month",
      "50 AI chat extractions per day",
      "CSV order import (up to 2,000 rows)",
      "Full settlement matching & mismatch alerts",
      "Repeat-return customer warnings",
    ],
  },
  {
    id: "standard",
    name: "Standard",
    pricePkr: "PKR 3,500",
    period: "per month",
    description: "For high-volume sellers reconciling multiple couriers weekly.",
    ctaLabel: "Start Standard plan",
    features: [
      "Unlimited orders",
      "200 AI chat extractions per day",
      "Priority settlement CSV processing",
      "Multi-courier tracking & payout history",
      "Dedicated email support",
    ],
  },
];

export const PREVIEW_ORDERS: PreviewOrderRow[] = [
  { orderNo: "#ORD-1048", customer: "Ayesha Khan", amount: "PKR 2,800", status: "Delivered" },
  { orderNo: "#ORD-1047", customer: "Usman Ali", amount: "PKR 4,200", status: "Shipped" },
  { orderNo: "#ORD-1046", customer: "Sara Malik", amount: "PKR 1,950", status: "Pending" },
];
