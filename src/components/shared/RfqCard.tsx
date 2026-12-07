import { useState, type ReactNode } from "react";
import { Calendar, Check, ChevronDown, ClipboardList, MapPin, MessageSquare, Package, Tag } from "lucide-react";
import { RFQ_STEPS, RFQ_STATUSES, rfqStatus, rfqStatusKey } from "@/lib/rfqStatus";
import { rfqDisplay } from "@/lib/rfqItems";

export interface RfqCardData {
  id: string;
  title: string;
  description: string | null;
  category: string | null;
  location: string | null;
  quantity: string | null;
  budget_range?: string | null;
  status?: string | null;
  admin_note?: string | null;
  created_at: string;
  updated_at?: string | null;
}

const PREVIEW = 6;
const fmt = (d?: string | null) =>
  d ? new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "";


interface RfqCardProps {
  rfq: RfqCardData;
  /** Extra row under the header, e.g. client details for admins. */
  meta?: ReactNode;
  /** Buttons in the top-right corner, e.g. edit / delete. */
  actions?: ReactNode;
  muted?: boolean;
}

export function RfqCard({ rfq, meta, actions, muted }: RfqCardProps) {
  const [open, setOpen] = useState(false);
  const key = rfqStatusKey(rfq.status);
  const status = rfqStatus(rfq.status);
  const stepIndex = RFQ_STEPS.indexOf(key);
  const { title, items, note: other } = rfqDisplay(rfq.title, rfq.description);
  const shown = open ? items : items.slice(0, PREVIEW);

  const facts = [
    { icon: Tag, value: rfq.category },
    { icon: MapPin, value: rfq.location },
    { icon: Package, value: rfq.quantity },
    { icon: Calendar, value: `Posted ${fmt(rfq.created_at)}` },
  ].filter((f) => f.value);

  return (
    <article className={`relative overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-shadow hover:shadow-md ${muted ? "opacity-70" : ""}`}>
      <span className={`absolute inset-y-0 left-0 w-1.5 ${status.bar}`} aria-hidden />

      <div className="p-5 md:p-6 pl-6 md:pl-7">
        {/* Header */}
        <div className="flex items-start gap-4">
          <div className="hidden sm:grid place-items-center w-12 h-12 shrink-0 rounded-xl bg-gradient-to-br from-primary to-emerald-500 text-white shadow-sm">
            <ClipboardList className="w-6 h-6" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <h3 className="font-heading text-lg md:text-xl font-bold leading-snug text-heading">{title}</h3>
              <div className="flex items-center gap-2 shrink-0">
                <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${status.className}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${status.dot}`} />
                  {status.label}
                </span>
                {actions}
              </div>
            </div>
            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1.5 text-sm text-muted-foreground">
              {facts.map(({ icon: Icon, value }) => (
                <span key={value} className="inline-flex items-center gap-1.5"><Icon className="w-4 h-4 text-primary/70" />{value}</span>
              ))}
            </div>
            {meta && <div className="mt-2">{meta}</div>}
          </div>
        </div>

        {/* Progress */}
        <ol className="mt-5 grid grid-cols-4 gap-2" aria-label="RFQ progress">
          {RFQ_STEPS.map((s, i) => {
            const done = key !== "closed" && i <= stepIndex;
            return (
              <li key={s} className="min-w-0">
                <div className={`h-1.5 rounded-full ${done ? "bg-primary" : "bg-muted"}`} />
                <p className={`mt-1.5 flex items-center gap-1 text-[11px] md:text-xs truncate ${done ? "text-primary font-semibold" : "text-muted-foreground"}`}>
                  {done && <Check className="w-3 h-3 shrink-0" />}{RFQ_STATUSES[s].label}
                </p>
              </li>
            );
          })}
        </ol>

        {/* Items */}
        {items.length > 0 && (
          <div className="mt-5 rounded-xl bg-muted/40 border border-border/60 p-4">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Items requested · {items.length}</p>
            <ol className="grid gap-x-6 gap-y-2.5 sm:grid-cols-2">
              {shown.map((item, i) => (
                <li key={i} className="flex items-start gap-2.5 text-sm text-foreground">
                  <span className="grid place-items-center w-5 h-5 shrink-0 rounded-full bg-primary/10 text-primary text-[11px] font-bold mt-px">{i + 1}</span>
                  <span>{item}</span>
                </li>
              ))}
            </ol>
            {items.length > PREVIEW && (
              <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open}
                className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline">
                {open ? "Show less" : `Show all ${items.length} items`}
                <ChevronDown className={`w-4 h-4 transition-transform ${open ? "rotate-180" : ""}`} />
              </button>
            )}
          </div>
        )}
        {other && <p className="mt-4 text-sm text-foreground/80 whitespace-pre-line">{other}</p>}

        {/* Latest update from the Foodadda team */}
        {rfq.admin_note && (
          <div className="mt-4 flex gap-3 rounded-xl border border-primary/20 bg-primary/5 p-4">
            <MessageSquare className="w-5 h-5 shrink-0 text-primary mt-0.5" />
            <div className="text-sm">
              <p className="font-semibold text-primary">Update from Foodadda{rfq.updated_at ? ` · ${fmt(rfq.updated_at)}` : ""}</p>
              <p className="text-foreground/85 mt-0.5">{rfq.admin_note}</p>
            </div>
          </div>
        )}
      </div>
    </article>
  );
}
