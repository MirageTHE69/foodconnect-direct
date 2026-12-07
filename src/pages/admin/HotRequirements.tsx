
import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/shared/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RFQ_STATUSES } from "@/lib/rfqStatus";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Plus, Trash2, Edit, Flame, User } from "lucide-react";
import { RfqCard } from "@/components/shared/RfqCard";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

interface HotRequirement {
  id: string;
  title: string;
  description: string | null;
  category: string | null;
  location: string | null;
  quantity: string | null;
  budget_range: string | null;
  is_active: boolean;
  status: string;
  admin_note: string | null;
  contact_user_id: string | null;
  created_at: string;
  updated_at: string;
}

interface ClientInfo { email: string | null; full_name: string | null }

const initialForm = {
  title: "",
  description: "",
  category: "",
  location: "",
  quantity: "",
  budget_range: "",
  is_active: true,
  status: "submitted",
  admin_note: "",
  client_email: "",
};

const AdminHotRequirements = () => {
  const [requirements, setRequirements] = useState<HotRequirement[]>([]);
  const [form, setForm] = useState(initialForm);
  const [editId, setEditId] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [clients, setClients] = useState<Record<string, ClientInfo>>({});
  const { toast } = useToast();

  const fetchAll = async () => {
    const { data } = await supabase
      .from("hot_requirements")
      .select("*")
      .order("created_at", { ascending: false });
    if (!data) return;
    setRequirements(data as HotRequirement[]);
    const ids = [...new Set(data.map((r) => r.contact_user_id).filter(Boolean))] as string[];
    if (ids.length) {
      const { data: profs } = await supabase.from("profiles").select("user_id, email, full_name").in("user_id", ids);
      setClients(Object.fromEntries((profs || []).map((p) => [p.user_id, { email: p.email, full_name: p.full_name }])));
    }
  };

  useEffect(() => { fetchAll(); }, []);

  const handleSave = async () => {
    if (!form.title.trim()) {
      toast({ title: "Title is required", variant: "destructive" });
      return;
    }
    setLoading(true);

    // Optional: post on behalf of a registered client, looked up by email.
    let contact_user_id: string | null | undefined = undefined;
    const email = form.client_email.trim().toLowerCase();
    if (email) {
      const { data: prof } = await supabase.from("profiles").select("user_id").ilike("email", email).maybeSingle();
      if (!prof) {
        setLoading(false);
        toast({ title: "Client not found", description: `No registered user with email ${email}`, variant: "destructive" });
        return;
      }
      contact_user_id = prof.user_id;
    }

    const payload = {
      title: form.title,
      description: form.description || null,
      category: form.category || null,
      location: form.location || null,
      quantity: form.quantity || null,
      budget_range: form.budget_range || null,
      is_active: form.is_active,
      status: form.status,
      admin_note: form.admin_note.trim() || null,
      ...(contact_user_id !== undefined ? { contact_user_id } : {}),
    };

    const save = (p: Partial<typeof payload>) =>
      editId
        ? supabase.from("hot_requirements").update(p).eq("id", editId)
        : supabase.from("hot_requirements").insert(p as typeof payload);

    let { error } = await save(payload);
    // Database without the status-tracking migration: save without status/note.
    if (error?.code === "42703" || error?.code === "PGRST204") {
      const { status, admin_note, ...base } = payload;
      ({ error } = await save(base));
      if (!error) toast({ title: "Saved without status", description: "Run the RFQ status migration in Supabase to enable status and update notes." });
    }

    setLoading(false);
    if (error) {
      toast({ title: "Error saving", description: error.message, variant: "destructive" });
    } else {
      toast({ title: editId ? "Updated" : "Created" });
      setDialogOpen(false);
      setForm(initialForm);
      setEditId(null);
      fetchAll();
    }
  };

  const handleEdit = (req: HotRequirement) => {
    setEditId(req.id);
    setForm({
      title: req.title,
      description: req.description || "",
      category: req.category || "",
      location: req.location || "",
      quantity: req.quantity || "",
      budget_range: req.budget_range || "",
      is_active: req.is_active,
      status: req.status || "submitted",
      admin_note: req.admin_note || "",
      client_email: (req.contact_user_id && clients[req.contact_user_id]?.email) || "",
    });
    setDialogOpen(true);
  };

  const handleDelete = async (id: string) => {
    await supabase.from("hot_requirements").delete().eq("id", id);
    fetchAll();
    toast({ title: "Deleted" });
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Flame className="w-6 h-6 text-destructive" />
            <h1 className="text-2xl font-bold text-foreground">Hot Requirements</h1>
          </div>
          <Dialog open={dialogOpen} onOpenChange={(open) => {
            setDialogOpen(open);
            if (!open) { setForm(initialForm); setEditId(null); }
          }}>
            <DialogTrigger asChild>
              <Button variant="hero" size="sm">
                <Plus className="w-4 h-4" />
                Add Requirement
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>{editId ? "Edit" : "New"} Hot Requirement</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label>Title *</Label>
                  <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
                </div>
                <div>
                  <Label>Description</Label>
                  <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Category</Label>
                    <Input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
                  </div>
                  <div>
                    <Label>Location</Label>
                    <Input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Quantity</Label>
                    <Input value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} />
                  </div>
                  <div>
                    <Label>Budget Range</Label>
                    <Input value={form.budget_range} onChange={(e) => setForm({ ...form, budget_range: e.target.value })} />
                  </div>
                </div>
                <div>
                  <Label>Client email (post on behalf of a registered user)</Label>
                  <Input type="email" placeholder="client@example.com" value={form.client_email} onChange={(e) => setForm({ ...form, client_email: e.target.value })} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Status</Label>
                    <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {Object.entries(RFQ_STATUSES).map(([k, v]) => <SelectItem key={k} value={k}>{v.label}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Update note (visible to client)</Label>
                    <Input value={form.admin_note} onChange={(e) => setForm({ ...form, admin_note: e.target.value })} />
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Switch checked={form.is_active} onCheckedChange={(v) => setForm({ ...form, is_active: v })} />
                  <Label>Active (show publicly in Hot Requirements)</Label>
                </div>
                <Button onClick={handleSave} disabled={loading} className="w-full" variant="hero">
                  {loading ? "Saving..." : "Save"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <div className="space-y-4">
          {requirements.map((req) => {
            const client = req.contact_user_id ? clients[req.contact_user_id] : undefined;
            return (
              <RfqCard
                key={req.id}
                rfq={req}
                muted={!req.is_active && !req.contact_user_id}
                meta={
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    {client && (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary/10 px-2.5 py-1 font-medium text-secondary">
                        <User className="w-3.5 h-3.5" />{client.full_name || "Client"} · {client.email}
                      </span>
                    )}
                    <span className={`rounded-full px-2.5 py-1 font-medium ${req.is_active ? "bg-emerald-50 text-emerald-700" : "bg-muted text-muted-foreground"}`}>
                      {req.is_active ? "Public" : "Private"}
                    </span>
                  </div>
                }
                actions={
                  <>
                    <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => handleEdit(req)} aria-label="Edit">
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => handleDelete(req.id)} aria-label="Delete">
                      <Trash2 className="w-4 h-4 text-destructive" />
                    </Button>
                  </>
                }
              />
            );
          })}
          {requirements.length === 0 && (
            <p className="text-center text-muted-foreground py-8">No hot requirements yet.</p>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default AdminHotRequirements;
