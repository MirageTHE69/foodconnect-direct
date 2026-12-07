import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { MapPin, Package, IndianRupee, ArrowRight, Flame, Tag, Clock, CheckCircle2, Loader2, Send, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useSubscription } from "@/hooks/useSubscription";
import { useToast } from "@/hooks/use-toast";
import { rfqDisplay, shortItem, timeAgo } from "@/lib/rfqItems";

interface HotRequirement {
  id: string;
  title: string;
  description: string | null;
  category: string | null;
  location: string | null;
  quantity: string | null;
  budget_range: string | null;
  contact_user_id: string | null;
  created_at: string;
}

const facts = (r: HotRequirement) => [
  { icon: MapPin, label: "Location", value: r.location },
  { icon: Package, label: "Quantity", value: r.quantity },
  { icon: IndianRupee, label: "Budget", value: r.budget_range },
  { icon: Tag, label: "Category", value: r.category },
].filter((f) => f.value);

const HotBadge = () => (
  <span className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-red-500 to-orange-500 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-white shadow-sm">
    <Flame className="w-3 h-3" /> Hot
  </span>
);

const emptyForm = { offer: "", terms: "", phone: "", message: "" };

const HotRequirements = () => {
  const [requirements, setRequirements] = useState<HotRequirement[]>([]);
  const [loading, setLoading] = useState(true);
  const [active, setActive] = useState<HotRequirement | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const { user } = useAuth();
  const { hasActiveSubscription } = useSubscription();
  const { toast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    supabase
      .from("hot_requirements")
      .select("*")
      .eq("is_active", true)
      .order("created_at", { ascending: false })
      .limit(6)
      .then(({ data }) => {
        if (data) setRequirements(data as HotRequirement[]);
        setLoading(false);
      });
  }, []);

  const open = (req: HotRequirement) => { setActive(req); setForm(emptyForm); setSent(false); };

  const sendResponse = async () => {
    if (!active || !user) return;
    if (!form.message.trim()) {
      toast({ title: "Please add a message", variant: "destructive" });
      return;
    }
    setSending(true);
    const name = (user.user_metadata?.full_name as string | undefined) || user.email || "Foodadda user";
    const message = [
      `RFQ: ${active.title}`,
      `RFQ ID: ${active.id}`,
      form.offer && `Price / offer: ${form.offer}`,
      form.terms && `MOQ / lead time: ${form.terms}`,
      form.phone && `Phone: ${form.phone}`,
    ].filter(Boolean).join("\n") + "\n\n" + form.message.trim();
    const { error } = await supabase.from("contact_submissions").insert({
      name,
      email: user.email || "",
      subject: `RFQ response: ${active.title.slice(0, 90)}`,
      message,
    });
    setSending(false);
    if (error) {
      toast({ title: "Could not send", description: error.message, variant: "destructive" });
      return;
    }
    setSent(true);
  };

  if (loading || requirements.length === 0) return null;

  const view = active ? rfqDisplay(active.title, active.description) : null;

  return (
    <section className="py-20 md:py-24 bg-warm">
      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-10">
          <div className="max-w-2xl">
            <p className="eyebrow mb-4"><Flame className="w-3.5 h-3.5" /> Live buying requirements</p>
            <h2 className="text-3xl md:text-5xl font-bold text-foreground mb-3">Hot Requirements</h2>
            <p className="text-muted-foreground">
              Active buying requirements from hotels, restaurants & businesses. Respond to connect directly with buyers.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 md:gap-6" data-stagger>
          {requirements.map((req) => {
            const d = rfqDisplay(req.title, req.description);
            const preview = d.items.slice(0, 4);
            return (
              <article key={req.id} className="card-modern group flex flex-col p-5 md:p-6">
                <div className="flex items-center justify-between mb-4">
                  <HotBadge />
                  <span className="inline-flex items-center gap-1 text-xs text-muted-foreground"><Clock className="w-3.5 h-3.5" />{timeAgo(req.created_at)}</span>
                </div>

                <h3 className="font-heading text-lg md:text-xl font-bold leading-snug text-heading line-clamp-2 mb-3">{d.title}</h3>

                {preview.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {preview.map((it, i) => (
                      <span key={i} className="rounded-full border border-border bg-background px-2.5 py-1 text-xs font-medium text-foreground/80 max-w-full truncate">{shortItem(it)}</span>
                    ))}
                    {d.items.length > preview.length && (
                      <span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary">+{d.items.length - preview.length} more</span>
                    )}
                  </div>
                ) : d.note ? (
                  <p className="text-sm text-muted-foreground line-clamp-3 mb-4">{d.note}</p>
                ) : null}

                <div className="mt-auto flex flex-wrap gap-x-4 gap-y-1.5 text-sm text-muted-foreground border-t border-border pt-4 mb-5">
                  {facts(req).slice(0, 3).map(({ icon: Icon, value }) => (
                    <span key={value} className="inline-flex items-center gap-1.5"><Icon className="w-4 h-4 text-primary/70" />{value}</span>
                  ))}
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <Button variant="outline" size="sm" className="rounded-xl" onClick={() => open(req)}>
                    <Eye className="w-4 h-4" /> Details
                  </Button>
                  <Button variant="hero" size="sm" className="rounded-xl" onClick={() => open(req)}>
                    Respond <ArrowRight className="w-4 h-4" />
                  </Button>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      <Dialog open={!!active} onOpenChange={(o) => !o && setActive(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto p-0 gap-0">
          {active && view && (
            <>
              <DialogHeader className="p-6 pb-5 bg-mesh border-b border-border text-left">
                <div className="flex items-center gap-3 mb-3">
                  <HotBadge />
                  <span className="text-xs text-muted-foreground">Posted {timeAgo(active.created_at).toLowerCase()}</span>
                </div>
                <DialogTitle className="font-heading text-2xl leading-snug text-heading">{view.title}</DialogTitle>
                <DialogDescription>Review the requirement and send your offer to the Foodadda sourcing team.</DialogDescription>
              </DialogHeader>

              <div className="p-6 space-y-6">
                {facts(active).length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {facts(active).map(({ icon: Icon, label, value }) => (
                      <div key={label} className="rounded-xl border border-border bg-muted/30 p-3">
                        <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground"><Icon className="w-3.5 h-3.5" />{label}</p>
                        <p className="mt-1 text-sm font-semibold text-foreground">{value}</p>
                      </div>
                    ))}
                  </div>
                )}

                {view.items.length > 0 && (
                  <div>
                    <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Items required · {view.items.length}</p>
                    <ol className="grid gap-2.5 sm:grid-cols-2">
                      {view.items.map((it, i) => {
                        const [name, ...rest] = it.split(":");
                        return (
                          <li key={i} className="flex gap-3 rounded-xl border border-border p-3">
                            <span className="grid place-items-center w-6 h-6 shrink-0 rounded-full bg-primary text-primary-foreground text-xs font-bold">{i + 1}</span>
                            <div className="text-sm">
                              <p className="font-semibold text-foreground">{name.trim()}</p>
                              {rest.length > 0 && <p className="text-muted-foreground mt-0.5">{rest.join(":").trim()}</p>}
                            </div>
                          </li>
                        );
                      })}
                    </ol>
                  </div>
                )}
                {view.note && <p className="text-sm text-foreground/80 whitespace-pre-line">{view.note}</p>}

                {/* Respond */}
                <div className="rounded-2xl border-2 border-primary/20 bg-primary/5 p-5">
                  {sent ? (
                    <div className="text-center py-4">
                      <CheckCircle2 className="w-12 h-12 text-primary mx-auto mb-3" />
                      <p className="font-heading text-lg font-bold text-heading">Response sent</p>
                      <p className="text-sm text-muted-foreground mt-1">The Foodadda team has your offer and will connect you with the buyer.</p>
                    </div>
                  ) : !user ? (
                    <div className="text-center">
                      <p className="font-semibold text-heading mb-1">Log in to respond to this requirement</p>
                      <p className="text-sm text-muted-foreground mb-4">Create a free account or log in to send your offer.</p>
                      <Button variant="hero" onClick={() => navigate("/auth")}>Log in / Sign up <ArrowRight className="w-4 h-4" /></Button>
                    </div>
                  ) : !hasActiveSubscription ? (
                    <div className="text-center">
                      <p className="font-semibold text-heading mb-1">Membership needed to respond</p>
                      <p className="text-sm text-muted-foreground mb-4">Activate a plan to send offers on hot requirements.</p>
                      <Button variant="hero" onClick={() => navigate("/subscribe")}>View plans <ArrowRight className="w-4 h-4" /></Button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <p className="font-heading text-lg font-bold text-heading">Send your response</p>
                      <div className="grid sm:grid-cols-2 gap-3">
                        <div><Label htmlFor="rfq-offer">Price / offer</Label><Input id="rfq-offer" placeholder="e.g. ₹12 per box" value={form.offer} onChange={(e) => setForm({ ...form, offer: e.target.value })} /></div>
                        <div><Label htmlFor="rfq-terms">MOQ / lead time</Label><Input id="rfq-terms" placeholder="e.g. 1,000 pcs · 5 days" value={form.terms} onChange={(e) => setForm({ ...form, terms: e.target.value })} /></div>
                      </div>
                      <div><Label htmlFor="rfq-phone">Phone</Label><Input id="rfq-phone" type="tel" placeholder="+91" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
                      <div><Label htmlFor="rfq-msg">Message *</Label><Textarea id="rfq-msg" rows={4} placeholder="Which items can you supply? Share specifications, samples and delivery details." value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} /></div>
                      <Button variant="hero" className="w-full" onClick={sendResponse} disabled={sending}>
                        {sending ? <><Loader2 className="w-4 h-4 animate-spin" /> Sending…</> : <><Send className="w-4 h-4" /> Send response to Foodadda</>}
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
};

export default HotRequirements;
