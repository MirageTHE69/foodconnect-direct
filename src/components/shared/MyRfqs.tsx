import { useEffect, useState } from "react";
import { ClipboardList } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { RfqCard, type RfqCardData } from "@/components/shared/RfqCard";
import { PostRfqButton } from "@/components/shared/PostRfqButton";

type Rfq = RfqCardData;

/** The signed-in user's own RFQs with the status and notes the Foodadda team sets. */
export function MyRfqs() {
  const { user } = useAuth();
  const [rfqs, setRfqs] = useState<Rfq[] | null>(null);

  useEffect(() => {
    if (!user) return;
    supabase
      .from("hot_requirements")
      .select("*")
      .eq("contact_user_id", user.id)
      .order("created_at", { ascending: false })
      .then(({ data }) => setRfqs((data as Rfq[]) || []));
  }, [user]);

  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between gap-4 space-y-0">
        <div>
          <CardTitle className="flex items-center gap-2"><ClipboardList className="w-5 h-5 text-primary" /> My RFQs</CardTitle>
          <CardDescription>Track the requirements you posted and updates from the Foodadda team.</CardDescription>
        </div>
        <PostRfqButton size="sm" showArrow={false}>Post RFQ</PostRfqButton>
      </CardHeader>
      <CardContent className="space-y-4">
        {rfqs === null && <p className="text-sm text-muted-foreground">Loading…</p>}
        {rfqs?.length === 0 && <p className="text-sm text-muted-foreground">You haven't posted any RFQs yet.</p>}
        {rfqs?.map((r) => <RfqCard key={r.id} rfq={r} />)}
      </CardContent>
    </Card>
  );
}
