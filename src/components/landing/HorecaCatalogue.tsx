import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Search, X, ChefHat, ArrowRight } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { PostRfqButton } from "@/components/shared/PostRfqButton";
import { tileStyle } from "@/lib/brandVisuals";
import {
  HORECA_CATALOGUE, HORECA_WORKFORCE, categoryItems, parseItems, type CatalogueCategory,
} from "@/lib/horecaCatalogue";

const Chip = ({ label, highlight }: { label: string; highlight?: boolean }) => (
  <Link
    to={`/search?q=${encodeURIComponent(label)}`}
    className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
      highlight
        ? "border-primary bg-primary/10 text-primary"
        : "border-border bg-background text-foreground/80 hover:border-primary hover:text-primary"
    }`}
  >
    {label}
  </Link>
);

const groupsOf = (category: CatalogueCategory, q: string) =>
  (category.sub ? Object.entries(category.sub) : ([["", category.items ?? ""]] as [string, string][]))
    .map(([name, items]) => [name, parseItems(items).filter((s) => !q || s.toLowerCase().includes(q))] as const)
    .filter(([, items]) => items.length > 0);

const GroupList = ({ groups, highlight }: { groups: ReturnType<typeof groupsOf>; highlight: boolean }) => (
  <div className="space-y-3">
    {groups.map(([name, items]) => (
      <div key={name || "items"}>
        {name && <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">{name}</p>}
        <div className="flex flex-wrap gap-1.5">
          {items.map((item) => <Chip key={item} label={item} highlight={highlight} />)}
        </div>
      </div>
    ))}
  </div>
);

/** Fixed-size card: every card in the grid has the same shape; the full list opens in a dialog. */
const CategoryCard = ({ category, index, query }: { category: CatalogueCategory; index: number; query: string }) => {
  const [open, setOpen] = useState(false);
  const q = query.toLowerCase();
  const all = categoryItems(category);
  const groups = groupsOf(category, q);
  const matchCount = groups.reduce((n, [, items]) => n + items.length, 0);

  return (
    <div className="card-modern group flex h-[340px] flex-col p-5">
      <div className="flex items-start gap-3 mb-4 shrink-0">
        <div className="icon-tile w-11 h-11 shrink-0 text-base font-bold" style={tileStyle(index)}>
          {category.name.charAt(0)}
        </div>
        <div className="min-w-0">
          <h3 className="font-semibold text-heading leading-snug font-sans line-clamp-1" title={category.name}>{category.name}</h3>
          <p className="text-xs text-muted-foreground line-clamp-1">
            {q ? `${matchCount} of ${all.length} items match` : `${all.length} items`}{category.units ? ` · ${category.units}` : ""}
          </p>
        </div>
      </div>

      <div className="relative flex-1 min-h-0 overflow-hidden">
        <GroupList groups={groups} highlight={!!q} />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-card to-transparent" />
      </div>

      <button
        type="button"
        onClick={() => setOpen(true)}
        className="mt-3 shrink-0 inline-flex items-center justify-between rounded-xl border border-border px-4 py-2.5 text-sm font-semibold text-primary transition-colors hover:border-primary hover:bg-primary/5"
      >
        View all {q ? matchCount : all.length} items
        <ArrowRight className="w-4 h-4" />
      </button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3">
              <span className="icon-tile w-10 h-10 text-sm font-bold" style={tileStyle(index)}>{category.name.charAt(0)}</span>
              {category.name}
            </DialogTitle>
            <DialogDescription>
              {all.length} items{category.units ? ` · Units: ${category.units}` : ""}. Tap any item to find suppliers.
            </DialogDescription>
          </DialogHeader>
          <GroupList groups={groupsOf(category, "")} highlight={false} />
          <div className="pt-2"><PostRfqButton size="default" className="w-full">Request Quotes for {category.name}</PostRfqButton></div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export const HorecaCatalogue = () => {
  const [tab, setTab] = useState<string>("all");
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();

  const totalItems = useMemo(
    () => new Set(HORECA_CATALOGUE.flatMap((g) => g.categories.flatMap(categoryItems))).size,
    [],
  );
  const totalCategories = HORECA_CATALOGUE.reduce((n, g) => n + g.categories.length, 0);

  const categories = useMemo(() => {
    const groups = tab === "all" ? HORECA_CATALOGUE : HORECA_CATALOGUE.filter((g) => g.id === tab);
    return groups.flatMap((g) => g.categories).filter(
      (c) => !q || c.name.toLowerCase().includes(q) || categoryItems(c).some((i) => i.toLowerCase().includes(q)),
    );
  }, [tab, q]);

  return (
    <section id="catalogue" className="py-16 md:py-24 bg-fresh scroll-mt-20">
      <div className="container mx-auto px-4">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 mb-8">
          <div className="max-w-2xl">
            <p className="eyebrow mb-4">HoReCa sourcing catalogue</p>
            <h2 className="text-3xl md:text-5xl font-bold text-foreground mb-3">Everything Your Kitchen and Hotel Buys</h2>
            <p className="text-muted-foreground">
              {totalCategories} categories and {totalItems}+ products, from fresh produce and spices to kitchen
              equipment, linen and professional services. Tap any item to find suppliers, or post an RFQ and
              we'll source it for you.
            </p>
          </div>
          <PostRfqButton className="self-start lg:self-auto">Request Quotes</PostRfqButton>
        </div>

        {/* Search */}
        <div className="relative max-w-xl mb-6" data-no-reveal>
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search the catalogue, e.g. mozzarella, chafing dish, basmati"
            aria-label="Search the HoReCa catalogue"
            className="w-full h-12 pl-12 pr-10 rounded-xl border border-border bg-card shadow-sm focus:outline-none focus:border-primary"
          />
          {query && (
            <button type="button" onClick={() => setQuery("")} aria-label="Clear search" className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-muted-foreground hover:text-foreground">
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Group tabs */}
        <div className="flex gap-2 overflow-x-auto pb-2 mb-8 -mx-4 px-4" data-no-reveal role="tablist">
          {[{ id: "all", label: "All" }, ...HORECA_CATALOGUE].map((g) => (
            <button
              key={g.id}
              type="button"
              role="tab"
              aria-selected={tab === g.id}
              onClick={() => setTab(g.id)}
              className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold border transition-all ${
                tab === g.id
                  ? "bg-secondary text-secondary-foreground border-secondary shadow-md"
                  : "bg-card text-foreground/80 border-border hover:border-primary hover:text-primary"
              }`}
            >
              {g.label}
            </button>
          ))}
        </div>

        {categories.length > 0 ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6" data-no-reveal>
            {categories.map((c, i) => (
              <CategoryCard key={c.name} category={c} index={i} query={q} />
            ))}
          </div>
        ) : (
          <div className="card-modern p-8 text-center max-w-xl mx-auto">
            <p className="font-semibold text-heading mb-1">No match for "{query}" in the catalogue</p>
            <p className="text-sm text-muted-foreground mb-5">Post an RFQ and our sourcing team will find suppliers for it.</p>
            <PostRfqButton />
          </div>
        )}

        {/* Workforce */}
        <div className="mt-16 rounded-3xl bg-navy-glow text-secondary-foreground p-6 md:p-10 relative overflow-hidden">
          <div className="absolute inset-0 bg-dots-light pointer-events-none" />
          <div className="relative">
            <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-8">
              <div>
                <p className="eyebrow-dark mb-4"><ChefHat className="w-3.5 h-3.5" /> HoReCa workforce</p>
                <h3 className="text-2xl md:text-3xl font-bold">Hiring Kitchen, Restaurant or Hotel Staff?</h3>
                <p className="text-secondary-foreground/75 mt-2 max-w-xl">Find candidates for these roles on Foodadda Jobs.</p>
              </div>
              <Button asChild size="lg" variant="outline" className="rounded-xl bg-transparent border-secondary-foreground/40 text-secondary-foreground hover:bg-secondary-foreground hover:text-secondary self-start md:self-auto">
                <Link to="/jobs">Browse Jobs <ArrowRight className="w-4 h-4" /></Link>
              </Button>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {Object.entries(HORECA_WORKFORCE).map(([group, roles]) => (
                <div key={group} className="card-dark p-5">
                  <p className="font-semibold mb-3">{group}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {parseItems(roles).map((r) => (
                      <span key={r} className="rounded-full bg-white/10 px-2.5 py-1 text-xs text-secondary-foreground/85">{r}</span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
