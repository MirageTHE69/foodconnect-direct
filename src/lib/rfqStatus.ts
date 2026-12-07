export const RFQ_STATUSES = {
  submitted: { label: "Submitted", className: "bg-slate-100 text-slate-700 border-slate-200", dot: "bg-slate-500", bar: "bg-slate-400" },
  under_review: { label: "Under review", className: "bg-amber-50 text-amber-800 border-amber-200", dot: "bg-amber-500", bar: "bg-amber-400" },
  sourcing: { label: "Sourcing suppliers", className: "bg-blue-50 text-blue-800 border-blue-200", dot: "bg-blue-500", bar: "bg-blue-500" },
  quotes_shared: { label: "Quotes shared", className: "bg-emerald-50 text-emerald-800 border-emerald-200", dot: "bg-emerald-500", bar: "bg-emerald-500" },
  closed: { label: "Closed", className: "bg-zinc-100 text-zinc-600 border-zinc-200", dot: "bg-zinc-400", bar: "bg-zinc-300" },
} as const;

export type RfqStatus = keyof typeof RFQ_STATUSES;

/** Progress steps shown on RFQ cards ("closed" sits outside the track). */
export const RFQ_STEPS: RfqStatus[] = ["submitted", "under_review", "sourcing", "quotes_shared"];

export const rfqStatusKey = (s: string | null | undefined): RfqStatus =>
  s && s in RFQ_STATUSES ? (s as RfqStatus) : "submitted";

export const rfqStatus = (s: string | null | undefined) => RFQ_STATUSES[rfqStatusKey(s)];
