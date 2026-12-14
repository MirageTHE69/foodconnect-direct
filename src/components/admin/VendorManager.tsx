import { useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Search, Trash2, ChevronLeft, ChevronRight, Phone, Mail, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

const PAGE = 25;
const selectClass = 'h-10 w-full rounded-md border border-input bg-background px-3 text-sm';

interface VendorRow {
  id: string;
  name: string;
  phone: string | null;
  email: string | null;
  address: string | null;
  product_offerings: string | null;
  sub_categories: { name: string; categories: { name: string } | null } | null;
}

/** Admin list of every directory vendor with its sub-category, with search, filters and delete. */
export function VendorManager() {
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [term, setTerm] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [subId, setSubId] = useState('');
  const [page, setPage] = useState(0);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [confirm, setConfirm] = useState<{ ids: string[]; label: string } | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Debounce the search box.
  useEffect(() => {
    const t = setTimeout(() => { setTerm(search.trim()); setPage(0); }, 350);
    return () => clearTimeout(t);
  }, [search]);

  const { data: categories = [] } = useQuery({
    queryKey: ['vm-categories'],
    queryFn: async () => (await supabase.from('categories').select('id,name').order('name')).data || [],
  });
  const { data: subs = [] } = useQuery({
    queryKey: ['vm-subs', categoryId],
    enabled: !!categoryId,
    queryFn: async () => (await supabase.from('sub_categories').select('id,name').eq('category_id', categoryId).order('name')).data || [],
  });

  const { data, isFetching } = useQuery({
    queryKey: ['vm-vendors', term, categoryId, subId, page],
    queryFn: async () => {
      // Category filter without a sub-category: limit to that category's sub-categories.
      let subIds: string[] | null = subId ? [subId] : null;
      if (!subId && categoryId) {
        subIds = ((await supabase.from('sub_categories').select('id').eq('category_id', categoryId)).data || []).map((s) => s.id);
        if (subIds.length === 0) return { rows: [] as VendorRow[], count: 0 };
      }
      let q = supabase
        .from('directory_vendors')
        .select('id,name,phone,email,address,product_offerings,sub_categories(name,categories(name))', { count: 'exact' })
        .order('name')
        .range(page * PAGE, page * PAGE + PAGE - 1);
      if (term) q = q.or(`name.ilike.%${term.replace(/[%,()]/g, ' ')}%,product_offerings.ilike.%${term.replace(/[%,()]/g, ' ')}%`);
      if (subIds) q = q.in('sub_category_id', subIds);
      const { data, count, error } = await q;
      if (error) throw error;
      return { rows: (data || []) as unknown as VendorRow[], count: count || 0 };
    },
  });

  const rows = data?.rows || [];
  const total = data?.count || 0;
  const pages = Math.max(1, Math.ceil(total / PAGE));
  const allOnPage = rows.length > 0 && rows.every((r) => selected.has(r.id));

  const toggle = (id: string) => setSelected((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  const togglePage = () => setSelected((s) => {
    const n = new Set(s);
    rows.forEach((r) => (allOnPage ? n.delete(r.id) : n.add(r.id)));
    return n;
  });

  const doDelete = async () => {
    if (!confirm) return;
    setDeleting(true);
    const { error } = await supabase.from('directory_vendors').delete().in('id', confirm.ids);
    setDeleting(false);
    if (error) { toast.error(error.message); return; }
    toast.success(`Deleted ${confirm.ids.length} vendor${confirm.ids.length > 1 ? 's' : ''}`);
    setSelected((s) => { const n = new Set(s); confirm.ids.forEach((id) => n.delete(id)); return n; });
    setConfirm(null);
    qc.invalidateQueries({ queryKey: ['vm-vendors'] });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>All vendors</CardTitle>
        <CardDescription>{total.toLocaleString('en-IN')} vendors{term || categoryId ? ' match your filters' : ' in the directory'}. Search, filter by category and delete vendors.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-3 md:grid-cols-[1fr_220px_220px]">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input className="pl-9" placeholder="Search vendor name or products" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <select className={selectClass} value={categoryId} aria-label="Category"
            onChange={(e) => { setCategoryId(e.target.value); setSubId(''); setPage(0); }}>
            <option value="">All categories</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <select className={selectClass} value={subId} aria-label="Sub-category" disabled={!categoryId}
            onChange={(e) => { setSubId(e.target.value); setPage(0); }}>
            <option value="">All sub-categories</option>
            {subs.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </div>

        {selected.size > 0 && (
          <div className="flex items-center justify-between rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-2.5">
            <span className="text-sm font-medium">{selected.size} selected</span>
            <div className="flex gap-2">
              <Button variant="ghost" size="sm" onClick={() => setSelected(new Set())}>Clear</Button>
              <Button variant="destructive" size="sm" onClick={() => setConfirm({ ids: [...selected], label: `${selected.size} selected vendors` })}>
                <Trash2 className="h-4 w-4" /> Delete selected
              </Button>
            </div>
          </div>
        )}

        <div className="overflow-x-auto rounded-lg border">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
              <tr>
                <th className="w-10 p-3"><Checkbox checked={allOnPage} onCheckedChange={togglePage} aria-label="Select page" /></th>
                <th className="p-3">Vendor</th>
                <th className="p-3">Category › Sub-category</th>
                <th className="p-3">Contact</th>
                <th className="w-14 p-3" />
              </tr>
            </thead>
            <tbody>
              {rows.map((v) => (
                <tr key={v.id} className="border-t align-top hover:bg-muted/30">
                  <td className="p-3"><Checkbox checked={selected.has(v.id)} onCheckedChange={() => toggle(v.id)} aria-label={`Select ${v.name}`} /></td>
                  <td className="p-3 min-w-[220px]">
                    <p className="font-semibold text-foreground">{v.name}</p>
                    {v.product_offerings && <p className="text-xs text-muted-foreground line-clamp-2 mt-0.5">{v.product_offerings}</p>}
                    {v.address && <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">{v.address}</p>}
                  </td>
                  <td className="p-3 min-w-[200px]">
                    <p className="text-xs text-muted-foreground">{v.sub_categories?.categories?.name || '—'}</p>
                    <span className="mt-1 inline-block rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">{v.sub_categories?.name || 'Unassigned'}</span>
                  </td>
                  <td className="p-3 text-xs space-y-1 min-w-[180px]">
                    {v.phone && <p className="flex items-center gap-1.5"><Phone className="h-3.5 w-3.5 text-muted-foreground" />{v.phone}</p>}
                    {v.email && <p className="flex items-center gap-1.5 break-all"><Mail className="h-3.5 w-3.5 text-muted-foreground" />{v.email}</p>}
                    {!v.phone && !v.email && <span className="text-muted-foreground">—</span>}
                  </td>
                  <td className="p-3">
                    <Button variant="ghost" size="icon" aria-label={`Delete ${v.name}`} onClick={() => setConfirm({ ids: [v.id], label: v.name })}>
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr><td colSpan={5} className="p-8 text-center text-muted-foreground">{isFetching ? 'Loading…' : 'No vendors found.'}</td></tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Page {page + 1} of {pages}{isFetching && rows.length > 0 ? ' · updating…' : ''}</span>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" disabled={page === 0} onClick={() => setPage((p) => p - 1)}><ChevronLeft className="h-4 w-4" /> Prev</Button>
            <Button variant="outline" size="sm" disabled={page + 1 >= pages} onClick={() => setPage((p) => p + 1)}>Next <ChevronRight className="h-4 w-4" /></Button>
          </div>
        </div>
      </CardContent>

      <AlertDialog open={!!confirm} onOpenChange={(o) => !o && !deleting && setConfirm(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete {confirm?.label}?</AlertDialogTitle>
            <AlertDialogDescription>This permanently removes {confirm && confirm.ids.length > 1 ? 'these vendors' : 'this vendor'} from the directory. This cannot be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={(e) => { e.preventDefault(); doDelete(); }} disabled={deleting} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              {deleting ? <><Loader2 className="h-4 w-4 animate-spin" /> Deleting…</> : 'Delete'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  );
}
