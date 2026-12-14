import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { DashboardLayout } from '@/components/shared/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { parseLeadFile } from '@/lib/leadImport';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { VendorManager } from '@/components/admin/VendorManager';

type Mode = 'taxonomy' | 'vendors';
type ImportRow = Record<string, string>;
const selectClass = 'h-10 w-full rounded-md border border-input bg-background px-3 text-sm';
const normalize = (value: string) => value.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

export default function AdminDirectory() {
  const [name, setName] = useState('');
  const [subcategory, setSubcategory] = useState('');
  const [type, setType] = useState('product');
  const [mode, setMode] = useState<Mode>('vendors');
  const [parentId, setParentId] = useState('');
  const [targetId, setTargetId] = useState('');
  const [preview, setPreview] = useState<{ rows: ImportRow[]; skipped: number; filename: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const directory = useQuery({
    queryKey: ['admin-directory'],
    queryFn: async () => {
      const { data, error } = await supabase.from('categories')
        .select('id, name, sub_categories(id, name, is_active)')
        .eq('is_active', true).order('name');
      if (error) throw error;
      return data;
    },
  });

  const parent = directory.data?.find((category) => category.id === parentId);
  const subcategories = (parent?.sub_categories ?? []).filter((item) => item.is_active)
    .sort((a, b) => a.name.localeCompare(b.name));
  const destination = subcategories.find((item) => item.id === targetId);

  const save = async (rows: ImportRow[], target?: string) => {
    setBusy(true);
    setError('');
    try {
      const { data, error } = await supabase.rpc('admin_import_directory', {
        import_rows: rows, target_subcategory: target,
      });
      if (error) {
        setError(error.message);
        return false;
      }
      toast.success(data ? `Added ${data} ${target ? 'vendor' : 'category'} records.` : 'These records already exist.');
      if (!target) await directory.refetch();
      return true;
    } catch {
      setError('The request could not be completed. You can safely retry.');
      return false;
    } finally {
      setBusy(false);
    }
  };

  const readFile = async (file: File) => {
    setBusy(true);
    setPreview(null);
    setError('');
    try {
      const { headers, rows } = await parseLeadFile(file);
      const columns = headers.map(normalize);
      const nameAliases = mode === 'taxonomy' ? ['category', 'category name']
        : ['company', 'company name', 'supplier name', 'vendor name', 'business name', 'supplier', 'vendor', 'name'];
      if (!nameAliases.some((alias) => columns.includes(alias))) {
        throw new Error(mode === 'taxonomy' ? 'Add a Category column.' : 'Add a Company or Vendor Name column.');
      }
      const records = rows.map((row): ImportRow => {
        const value = (...aliases: string[]) => aliases.map((alias) => row[columns.indexOf(alias)]).find(Boolean) ?? '';
        const name = value(...nameAliases);
        if (mode === 'taxonomy') {
          const type = value('type', 'category type').toLowerCase() || 'product';
          if (name && !['product', 'service'].includes(type)) throw new Error(`Invalid category type for ${name}. Use product or service.`);
          return { name, type, subcategory: value('subcategory', 'sub category', 'subcategory name', 'sub category name') };
        }
        const address = [...new Set([value('address', 'location address', 'location'), value('city', 'district'), value('state')].filter(Boolean))].join(', ');
        return {
          name, address, email: value('email', 'e mail'), phone: value('phone', 'mobile', 'contact number', 'whatsapp'),
          products: value('product offerings', 'products', 'products notes', 'specialty') ||
            row[columns.findIndex((column) => /\b(products|offered|varieties)\b/.test(column))] || '',
          source: value('source url', 'source link', 'source', 'website').match(/https?:\/\/[^\s;,]+/i)?.[0] ?? '',
        };
      }).filter((row) => row.name);
      if (records.length < 1 || records.length > 1000) throw new Error('Upload a file with 1 to 1,000 named rows.');
      setPreview({ rows: records, skipped: rows.length - records.length, filename: file.name });
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Could not read the spreadsheet.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-6xl space-y-6">
        <h1 className="text-3xl font-bold">Vendor Directory</h1>
        <Card>
          <CardHeader><CardTitle>Add a category or subcategory</CardTitle></CardHeader>
          <CardContent>
            <form className="grid gap-4 sm:grid-cols-2" onSubmit={async (event) => {
              event.preventDefault();
              if (await save([{ name: name.trim(), subcategory: subcategory.trim(), type }])) {
                setName('');
                setSubcategory('');
              }
            }}>
              <div className="space-y-2"><Label htmlFor="category-name">Category name</Label>
                <Input id="category-name" value={name} onChange={(event) => setName(event.target.value)} required maxLength={200} list="directory-category-names" />
                <datalist id="directory-category-names">{directory.data?.map((category) => <option key={category.id} value={category.name} />)}</datalist>
              </div>
              <div className="space-y-2"><Label htmlFor="subcategory-name">Subcategory name (optional)</Label>
                <Input id="subcategory-name" value={subcategory} onChange={(event) => setSubcategory(event.target.value)} maxLength={200} />
              </div>
              <div className="space-y-2"><Label htmlFor="directory-type">Category type</Label>
                <select id="directory-type" className={selectClass} value={type} onChange={(event) => setType(event.target.value)}>
                  <option value="product">Product</option><option value="service">Service</option>
                </select>
              </div>
              <Button type="submit" className="self-end" disabled={busy || !name.trim()}>Save category</Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Import a spreadsheet</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2"><Label htmlFor="directory-mode">Import type</Label>
              <select id="directory-mode" className={selectClass} value={mode} disabled={busy} onChange={(event) => {
                setMode(event.target.value === 'taxonomy' ? 'taxonomy' : 'vendors');
                setPreview(null);
                setError('');
              }}>
                <option value="vendors">Vendors</option><option value="taxonomy">Categories and subcategories</option>
              </select>
            </div>
            {mode === 'vendors' && (
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2"><Label htmlFor="vendor-category">Category</Label>
                  <select id="vendor-category" className={selectClass} value={parentId} disabled={busy || directory.isPending} onChange={(event) => {
                    setParentId(event.target.value);
                    setTargetId('');
                    setPreview(null);
                  }}>
                    <option value="">Choose category</option>
                    {directory.data?.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
                  </select>
                </div>
                <div className="space-y-2"><Label htmlFor="vendor-subcategory">Subcategory</Label>
                  <select id="vendor-subcategory" className={selectClass} value={targetId} disabled={busy || !parent} onChange={(event) => {
                    setTargetId(event.target.value);
                    setPreview(null);
                  }}>
                    <option value="">Choose subcategory</option>
                    {subcategories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
                  </select>
                </div>
              </div>
            )}
            {directory.isError && <p role="alert" className="text-sm text-destructive">Could not load the category list. <button type="button" className="underline" onClick={() => void directory.refetch()}>Retry</button></p>}
            <div className="space-y-2">
              <Label htmlFor="directory-sheet">Spreadsheet (.xlsx or .csv)</Label>
              <p className="text-sm text-muted-foreground">
                Excel imports use the first worksheet. {mode === 'taxonomy'
                  ? 'Use Category, Subcategory (optional), and Type (optional, defaults to product).'
                  : 'Use Company or Vendor Name. Optional columns include Address, City, State, Email, Phone, Products, and Source URL.'}
              </p>
              <Input id="directory-sheet" type="file" accept=".xlsx,.csv" disabled={busy || (mode === 'vendors' && !destination)} onChange={(event) => {
                const file = event.currentTarget.files?.[0];
                event.currentTarget.value = '';
                if (file) void readFile(file);
              }} />
            </div>
            {preview && (
              <div className="space-y-3 rounded-md border p-4">
                <p className="break-words font-medium">{preview.filename} · {preview.rows.length} rows ready</p>
                {destination && mode === 'vendors' && <p className="text-sm">{parent?.name} / {destination.name}</p>}
                {preview.skipped > 0 && <p className="text-sm text-muted-foreground">{preview.skipped} rows without names will be skipped.</p>}
                <ul className="list-disc space-y-1 pl-5 text-sm">
                  {preview.rows.slice(0, 8).map((row, index) => <li key={index}>{row.name}{row.subcategory && ` / ${row.subcategory}`}{row.products && ` · ${row.products}`}</li>)}
                </ul>
                {preview.rows.length > 8 && <p className="text-sm text-muted-foreground">Showing the first 8 rows.</p>}
                <p className="text-sm text-muted-foreground">Existing records are kept. Vendor names already listed in this subcategory are skipped.</p>
                <Button disabled={busy || (mode === 'vendors' && !destination)} onClick={async () => {
                  if (await save(preview.rows, mode === 'vendors' ? destination?.id : undefined)) setPreview(null);
                }}>Import {preview.rows.length} rows</Button>
              </div>
            )}
            {busy && <p role="status" className="text-sm text-muted-foreground">Working…</p>}
          </CardContent>
        </Card>
        <VendorManager />
        {error && <p role="alert" className="rounded-md border border-destructive p-3 text-sm text-destructive">{error}</p>}
      </div>
    </DashboardLayout>
  );
}
