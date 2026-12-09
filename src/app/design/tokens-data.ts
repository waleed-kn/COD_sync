import type {
  DropzoneFile,
  OrderStatus,
  SelectOption,
  StatCardTone,
  StatCardTrend,
  StepItem,
} from "@/shared/components/ui";

export interface ColorSwatch {
  name: string;
  token: string;
  hex: string;
  swatchClass: string;
  bordered?: boolean;
}

export interface ColorGroup {
  title: string;
  swatches: ColorSwatch[];
}

export interface StatusPillItem {
  status: OrderStatus;
  bgHex: string;
  textHex: string;
}

export interface DemoStatItem {
  id: string;
  label: string;
  value: string;
  tone: StatCardTone;
  trend: StatCardTrend;
}

export const DESIGN_COLOR_GROUPS: ColorGroup[] = [
  {
    title: "Surfaces & Text",
    swatches: [
      { name: "Background", token: "--bg", hex: "#F5F2EC", swatchClass: "bg-bg", bordered: true },
      { name: "Surface", token: "--surface", hex: "#FBFAF7", swatchClass: "bg-surface", bordered: true },
      { name: "Border", token: "--border", hex: "#E7E2D8", swatchClass: "bg-border" },
      { name: "Text", token: "--text", hex: "#1E2420", swatchClass: "bg-text" },
      { name: "Text Muted", token: "--text-muted", hex: "#6B6F68", swatchClass: "bg-text-muted" },
      { name: "Text Faint", token: "--text-faint", hex: "#9A9C94", swatchClass: "bg-text-faint" },
    ],
  },
  {
    title: "Sidebar",
    swatches: [
      { name: "Sidebar", token: "--sidebar", hex: "#1D211F", swatchClass: "bg-sidebar" },
      { name: "Sidebar Text", token: "--sidebar-text", hex: "#C9CCC4", swatchClass: "bg-sidebar-text" },
      {
        name: "Sidebar Active Bg",
        token: "--sidebar-active-bg",
        hex: "#4A6B57",
        swatchClass: "bg-sidebar-active-bg",
      },
      {
        name: "Sidebar Active Text",
        token: "--sidebar-active-text",
        hex: "#FFFFFF",
        swatchClass: "bg-sidebar-active-text",
        bordered: true,
      },
    ],
  },
  {
    title: "Brand & Accents",
    swatches: [
      { name: "Primary", token: "--primary", hex: "#4A6B57", swatchClass: "bg-primary" },
      { name: "Primary Hover", token: "--primary-hover", hex: "#3E5A49", swatchClass: "bg-primary-hover" },
      { name: "Primary Soft", token: "--primary-soft", hex: "#E3EDE5", swatchClass: "bg-primary-soft" },
      { name: "Sage", token: "--sage", hex: "#8DA798", swatchClass: "bg-sage" },
      { name: "Sand", token: "--sand", hex: "#E6D8C6", swatchClass: "bg-sand" },
      { name: "Accent (Terracotta)", token: "--accent", hex: "#E07F5C", swatchClass: "bg-accent" },
      { name: "Accent Soft", token: "--accent-soft", hex: "#FBE8DC", swatchClass: "bg-accent-soft" },
      { name: "Danger", token: "--danger", hex: "#B54531", swatchClass: "bg-danger" },
      { name: "Danger Soft", token: "--danger-soft", hex: "#F9E0DA", swatchClass: "bg-danger-soft" },
    ],
  },
];

export const DESIGN_STATUS_PILLS: StatusPillItem[] = [
  { status: "Delivered", bgHex: "#D9E8DD", textHex: "#2F6B45" },
  { status: "Shipped", bgHex: "#E4EAE3", textHex: "#4D6254" },
  { status: "Pending", bgHex: "#FBE8DC", textHex: "#9A4D2A" },
  { status: "Returned", bgHex: "#F9E0DA", textHex: "#A13B2B" },
  { status: "Paid", bgHex: "#CFE3D5", textHex: "#265A3A" },
];

export const DESIGN_DEMO_STATS: DemoStatItem[] = [
  {
    id: "total",
    label: "Total Orders",
    value: "48",
    tone: "accent",
    trend: { direction: "up", value: "12%", label: "vs. last 7 days" },
  },
  {
    id: "delivered",
    label: "Delivered",
    value: "34",
    tone: "primary",
    trend: { direction: "up", value: "18%", label: "vs. last 7 days" },
  },
  {
    id: "returned",
    label: "Returned",
    value: "5",
    tone: "danger",
    trend: { direction: "down", value: "28%", label: "vs. last 7 days" },
  },
  {
    id: "cod",
    label: "COD Amount",
    value: "PKR 182,400",
    tone: "primary",
    trend: { direction: "up", value: "14%", label: "vs. last 7 days" },
  },
  {
    id: "unmatched",
    label: "Unmatched Payments",
    value: "3",
    tone: "accent",
    trend: { direction: "down", value: "50%", label: "vs. last 7 days" },
  },
];

export const DESIGN_COURIER_OPTIONS: SelectOption[] = [
  { value: "tcs", label: "TCS Express" },
  { value: "leopards", label: "Leopards Courier" },
  { value: "postex", label: "PostEx" },
  { value: "trax", label: "Trax Logistics" },
];

export const DESIGN_RECONCILE_STEPS: StepItem[] = [
  { id: "upload", label: "Upload CSV" },
  { id: "map", label: "Map Columns" },
  { id: "review", label: "Process & Review" },
];

export const DESIGN_SAMPLE_FILE: DropzoneFile = {
  name: "settlement_dec_2026.csv",
  size: 2516582,
};
