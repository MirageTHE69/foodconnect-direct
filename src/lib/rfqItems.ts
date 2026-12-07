/**
 * Splits RFQ text into an intro and numbered items. Handles both one-item-per-line
 * lists and inline lists such as "I need: 1. Pizza box. 2. Choco lava premix."
 */
export const parseRfqItems = (text: string | null | undefined) => {
  const parts = (text || "").split(/(?:^|\s+)\d{1,2}[.)]\s+/);
  const intro = (parts[0] || "").trim();
  const items = parts.slice(1).map((p) => p.trim().replace(/\.$/, "")).filter(Boolean);
  return { intro, items };
};

/** Short label for an item: the part before any ":" explanation. */
export const shortItem = (item: string) => item.split(":")[0].trim();

/** Title, items and extra text for display, whichever field the list was typed into. */
export const rfqDisplay = (title: string, description: string | null) => {
  const t = parseRfqItems(title);
  const d = parseRfqItems(description);
  const items = d.items.length ? d.items : t.items;
  // A pasted list in the title becomes a short, readable title.
  const cleanTitle = t.items.length ? `Sourcing requirement · ${items.length} items` : title;
  const intro = d.items.length ? d.intro : t.items.length ? "" : description || "";
  // Drop lead-ins like "I require the following items:" that only introduce the list.
  const note = intro && !intro.trim().endsWith(":") && intro !== title ? intro : "";
  return { title: cleanTitle, items, note };
};

export const timeAgo = (d: string) => {
  const days = Math.floor((Date.now() - new Date(d).getTime()) / 86400000);
  if (days < 1) return "Today";
  if (days === 1) return "Yesterday";
  if (days < 30) return `${days} days ago`;
  return new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
};
