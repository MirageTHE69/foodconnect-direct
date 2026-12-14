import { useId, useRef, useState, type FormEvent } from 'react';
import { Loader2, UserPlus } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { supabase } from '@/integrations/supabase/client';
import { LEAD_FIELD_LABELS, cleanEmail, phoneKey } from '@/lib/leadImport';
import { fetchAllRows } from '@/lib/outreach';

const fields = [
  { name: 'name', autoComplete: 'name', maxLength: 200 },
  { name: 'company', autoComplete: 'organization', maxLength: 200 },
  { name: 'email', type: 'email', autoComplete: 'email', maxLength: 254 },
  { name: 'phone', type: 'tel', autoComplete: 'tel', maxLength: 100 },
  { name: 'business_type', maxLength: 120 },
  { name: 'city', autoComplete: 'address-level2', maxLength: 120 },
] as const;

export function AddLeadDialog({ onAdded }: { onAdded: (seq: number) => void }) {
  const id = useId();
  const savingRef = useRef(false);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleOpenChange = (nextOpen: boolean) => {
    if (savingRef.current) return;
    setError('');
    setOpen(nextOpen);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (savingRef.current) return;
    const form = new FormData(event.currentTarget);
    const value = (field: string) => String(form.get(field) ?? '').trim() || null;
    const company = value('company');
    const name = value('name') ?? company;
    const rawEmail = value('email');
    const email = rawEmail?.toLowerCase() ?? null;
    const phone = value('phone');

    if (!name) return setError('Enter a name or company.');
    if (!email && !phone) return setError('Enter an email address or phone number.');
    if (email && cleanEmail(email) !== email) return setError('Enter a valid email address.');
    if (phone && (!/^\+?[\d().\s-]+$/.test(phone) || !/^\d{7,15}$/.test(phone.replace(/\D/g, '').replace(/^00/, '')))) {
      return setError('Enter a valid phone number with 7 to 15 digits.');
    }

    savingRef.current = true;
    setSaving(true);
    setError('');

    let seq: number;
    try {
      if (!email && phone) {
        const existing = await fetchAllRows((from, to) => supabase
          .from('outreach_leads')
          .select('phone')
          .is('email', null)
          .not('phone', 'is', null)
          .order('seq')
          .range(from, to));
        const key = phoneKey(phone);
        if (existing.some((lead) => phoneKey(lead.phone) === key)) {
          setError('A lead with this phone number already exists.');
          return;
        }
      }

      const { data, error: insertError } = await supabase.from('outreach_leads').insert({
        name,
        email,
        phone,
        company,
        business_type: value('business_type'),
        city: value('city'),
        notes: value('notes'),
        source: 'Manual entry',
      }).select('seq').single();

      if (insertError) {
        if (insertError.code === '23505' && email) {
          setError('A lead with this email address already exists.');
          return;
        }
        throw insertError;
      }
      seq = data.seq;
    } catch {
      setError('Could not save the lead. Please try again.');
      return;
    } finally {
      savingRef.current = false;
      setSaving(false);
    }

    setOpen(false);
    toast.success(`Lead added: ${name}`);
    onAdded(seq);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button><UserPlus className="h-4 w-4 mr-2" />Add New Lead</Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90dvh] w-[calc(100%-2rem)] overflow-y-auto rounded-lg">
        <DialogHeader>
          <DialogTitle>Add New Lead</DialogTitle>
          <DialogDescription>Enter a name or company and at least one contact method. You can fill in the other details if you have them.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4" aria-busy={saving}>
          <fieldset disabled={saving} className="grid gap-4 sm:grid-cols-2">
            {fields.map(({ name, ...props }) => (
              <div key={name} className="space-y-1.5">
                <Label htmlFor={`${id}-${name}`}>{LEAD_FIELD_LABELS[name]}</Label>
                <Input id={`${id}-${name}`} name={name} {...props} />
              </div>
            ))}
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor={`${id}-notes`}>Notes</Label>
              <Textarea id={`${id}-notes`} name="notes" rows={3} />
            </div>
          </fieldset>
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          <DialogFooter className="gap-2 sm:gap-0">
            <Button type="button" variant="outline" onClick={() => handleOpenChange(false)} disabled={saving}>Cancel</Button>
            <Button type="submit" disabled={saving}>
              {saving ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Saving lead...</> : 'Add lead'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
