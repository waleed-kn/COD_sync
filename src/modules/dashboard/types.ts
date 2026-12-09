export type RangeKey = "7d" | "30d" | "90d";

export type CardStat = {
  value: number;
  previous: number;
  changePct: number | null;
};

export type DashboardData = {
  range: RangeKey;
  days: number;
  from: string;
  to: string;
  cards: {
    totalOrders: CardStat;
    delivered: CardStat;
    returned: CardStat;
    codAmount: CardStat;
    unmatched: CardStat;
  };
  statusBreakdown: { status: string; count: number }[];
  perDay: { day: string; orders: number; returned: number }[];
};
