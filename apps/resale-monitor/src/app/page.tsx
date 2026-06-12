"use client";

import { type CSSProperties, useEffect, useMemo, useState } from "react";
import {
  BadgePlus,
  BarChart3,
  BicepsFlexed,
  Boxes,
  Briefcase,
  CalendarDays,
  CheckCircle2,
  CircleDollarSign,
  Crown,
  Footprints,
  Gem,
  Glasses,
  PackageCheck,
  PackageOpen,
  RefreshCw,
  RotateCcw,
  Search,
  Shirt,
  ShoppingBag,
  Sparkles,
  Trash2,
  TrendingUp
} from "lucide-react";
import {
  type Category,
  type InventoryItem,
  type InventoryPayload,
  type Source,
  categories,
  createItem,
  deleteItem,
  formatCurrency,
  loadItems,
  parseMoney,
  sources,
  todayIso,
  updateItem
} from "../lib/inventory";

type FormState = {
  name: string;
  category: Category;
  purchasePrice: string;
  isSold: boolean;
  salePrice: string;
  source: Source;
  purchaseDate: string;
  saleDate: string;
};

type MonthWindow = {
  start: string;
  end: string;
  label: string;
};

const emptyMonthWindow: MonthWindow = {
  start: "",
  end: "",
  label: "Aktualny miesiac"
};

const emptyForm = (date = ""): FormState => ({
  name: "",
  category: "Koszulki",
  purchasePrice: "",
  isSold: false,
  salePrice: "",
  source: "Secondhand",
  purchaseDate: date,
  saleDate: date
});

const statusOptions = ["Wszystkie", "Na stanie", "Sprzedane"] as const;
type StatusFilter = (typeof statusOptions)[number];
const sortOptions = [
  "Najnowsze dodane",
  "Data zakupu: najnowsze",
  "Data zakupu: najstarsze",
  "Data sprzedazy: najnowsze",
  "Nazwa A-Z",
  "Cena zakupu: najwyzsza",
  "Cena sprzedazy: najwyzsza"
] as const;
type SortMode = (typeof sortOptions)[number];

const categoryIcons = {
  Koszulki: Shirt,
  Longsleeve: Shirt,
  Jersey: BicepsFlexed,
  Bluzy: Shirt,
  Swetry: Shirt,
  Topy: Gem,
  Koszule: Shirt,
  Spodnie: Boxes,
  Jeansy: Boxes,
  Cargo: Briefcase,
  Spodenki: ShoppingBag,
  Buty: Footprints,
  Kurtki: Crown,
  Czapki: Crown,
  Akcesoria: Glasses,
  Inne: PackageOpen
} satisfies Record<Category, typeof Shirt>;

const sourceThemes = {
  Kakobuy: {
    gradient: "linear-gradient(135deg, rgba(255, 255, 255, 0.72), rgba(255, 65, 65, 0.34), rgba(255, 255, 255, 0.5))",
    border: "rgba(224, 36, 36, 0.36)",
    glow: "rgba(224, 36, 36, 0.18)",
    ink: "#9f1f1f",
    glass: "rgba(255, 244, 244, 0.8)"
  },
  Temu: {
    gradient: "linear-gradient(135deg, rgba(255, 122, 24, 0.46), rgba(255, 181, 77, 0.34), rgba(255, 255, 255, 0.5))",
    border: "rgba(255, 122, 24, 0.4)",
    glow: "rgba(255, 122, 24, 0.2)",
    ink: "#8d3a05",
    glass: "rgba(255, 244, 232, 0.78)"
  },
  AliExpress: {
    gradient: "linear-gradient(135deg, rgba(255, 91, 36, 0.38), rgba(255, 54, 108, 0.26), rgba(255, 249, 240, 0.54))",
    border: "rgba(255, 91, 36, 0.36)",
    glow: "rgba(255, 91, 36, 0.18)",
    ink: "#a33613",
    glass: "rgba(255, 239, 232, 0.8)"
  },
  Secondhand: {
    gradient: "linear-gradient(135deg, rgba(124, 61, 255, 0.46), rgba(255, 79, 171, 0.28), rgba(255, 255, 255, 0.58))",
    border: "rgba(124, 61, 255, 0.42)",
    glow: "rgba(124, 61, 255, 0.24)",
    ink: "#4b1f9a",
    glass: "rgba(244, 237, 255, 0.84)"
  }
} satisfies Record<Source, { gradient: string; border: string; glow: string; ink: string; glass: string }>;

function sourceStyle(source: Source) {
  const theme = sourceThemes[source];
  return {
    "--source-gradient": theme.gradient,
    "--source-border": theme.border,
    "--source-glow": theme.glow,
    "--source-ink": theme.ink,
    "--source-glass": theme.glass
  } as CSSProperties & Record<string, string>;
}

function isDateInRange(date: string | null, from: string, to: string) {
  if (!date) {
    return !from && !to;
  }

  return (!from || date >= from) && (!to || date <= to);
}

function isNullableDateInRange(date: string | null, from: string, to: string) {
  if (!from && !to) {
    return true;
  }

  return isDateInRange(date, from, to);
}

function sortItems(a: InventoryItem, b: InventoryItem, mode: SortMode) {
  switch (mode) {
    case "Data zakupu: najnowsze":
      return compareDatesDesc(a.purchase_date, b.purchase_date);
    case "Data zakupu: najstarsze":
      return compareDatesAsc(a.purchase_date, b.purchase_date);
    case "Data sprzedazy: najnowsze":
      return compareDatesDesc(a.sale_date, b.sale_date);
    case "Nazwa A-Z":
      return a.name.localeCompare(b.name, "pl", { sensitivity: "base" });
    case "Cena zakupu: najwyzsza":
      return Number(b.purchase_price) - Number(a.purchase_price);
    case "Cena sprzedazy: najwyzsza":
      return Number(b.sale_price ?? -1) - Number(a.sale_price ?? -1);
    case "Najnowsze dodane":
    default:
      return compareDatesDesc(a.created_at, b.created_at);
  }
}

function compareDatesDesc(a: string | null, b: string | null) {
  return new Date(b ?? "0001-01-01").getTime() - new Date(a ?? "0001-01-01").getTime();
}

function compareDatesAsc(a: string | null, b: string | null) {
  return new Date(a ?? "9999-12-31").getTime() - new Date(b ?? "9999-12-31").getTime();
}

function getMonthWindow(baseDate: Date): MonthWindow {
  const year = baseDate.getFullYear();
  const month = baseDate.getMonth();
  const start = toDateInputValue(new Date(year, month, 1));
  const end = toDateInputValue(new Date(year, month + 1, 0));
  const label = new Intl.DateTimeFormat("pl-PL", { month: "long", year: "numeric" }).format(baseDate);

  return { start, end, label };
}

function toDateInputValue(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatRangeDate(date: string) {
  if (!date) {
    return "--";
  }

  return new Date(`${date}T00:00:00`).toLocaleDateString("pl-PL", {
    day: "2-digit",
    month: "2-digit"
  });
}

export default function ResaleMonitor() {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [form, setForm] = useState<FormState>(() => emptyForm());
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<Category | "Wszystkie">("Wszystkie");
  const [sourceFilter, setSourceFilter] = useState<Source | "Wszystkie">("Wszystkie");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("Wszystkie");
  const [purchaseDateFrom, setPurchaseDateFrom] = useState("");
  const [purchaseDateTo, setPurchaseDateTo] = useState("");
  const [saleDateFrom, setSaleDateFrom] = useState("");
  const [saleDateTo, setSaleDateTo] = useState("");
  const [sortMode, setSortMode] = useState<SortMode>("Najnowsze dodane");
  const [currentDate, setCurrentDate] = useState("Dzisiaj");
  const [monthWindow, setMonthWindow] = useState<MonthWindow>(emptyMonthWindow);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<FormState>(() => emptyForm());
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [message, setMessage] = useState("Lacze z Supabase...");

  const refresh = async () => {
    setLoading(true);
    try {
      const data = await loadItems();
      setItems(data);
      setMessage(`Zaladowano ${data.length} rekordow z Supabase.`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Nie udalo sie pobrac danych.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const today = todayIso();
    const now = new Date();
    setCurrentDate(new Intl.DateTimeFormat("pl-PL", { dateStyle: "full" }).format(now));
    setMonthWindow(getMonthWindow(now));
    setForm((current) => ({
      ...current,
      purchaseDate: current.purchaseDate || today,
      saleDate: current.saleDate || today
    }));
    void refresh();
  }, []);

  const metrics = useMemo(() => {
    const totalCost = items.reduce((sum, item) => sum + Number(item.purchase_price), 0);
    const revenue = items.reduce((sum, item) => sum + Number(item.sale_price ?? 0), 0);
    const sold = items.filter((item) => item.is_sold);
    const available = items.filter((item) => !item.is_sold);
    const profit = sold.reduce((sum, item) => sum + Number(item.sale_price ?? 0) - Number(item.purchase_price), 0);
    const hasMonth = Boolean(monthWindow.start && monthWindow.end);
    const monthlyPurchases = hasMonth ? items.filter((item) => isDateInRange(item.purchase_date, monthWindow.start, monthWindow.end)) : [];
    const monthlySold = hasMonth ? sold.filter((item) => isDateInRange(item.sale_date, monthWindow.start, monthWindow.end)) : [];
    const monthlyCost = monthlyPurchases.reduce((sum, item) => sum + Number(item.purchase_price), 0);
    const monthlyRevenue = monthlySold.reduce((sum, item) => sum + Number(item.sale_price ?? 0), 0);
    const monthlyProfit = monthlySold.reduce((sum, item) => sum + Number(item.sale_price ?? 0) - Number(item.purchase_price), 0);

    return {
      totalCost,
      revenue,
      totalProducts: items.length,
      available: available.length,
      sold: sold.length,
      profit,
      averageMargin: sold.length && revenue > 0 ? Math.round((profit / revenue) * 100) : 0,
      month: {
        cost: monthlyCost,
        revenue: monthlyRevenue,
        profit: monthlyProfit,
        purchased: monthlyPurchases.length,
        sold: monthlySold.length,
        availableChange: monthlyPurchases.length - monthlySold.length
      }
    };
  }, [items, monthWindow.end, monthWindow.start]);

  const filteredItems = useMemo(() => {
    return items
      .filter((item) => {
        const normalizedQuery = query.trim().toLowerCase();
        const matchesQuery =
          normalizedQuery.length === 0 ||
          item.name.toLowerCase().includes(normalizedQuery) ||
          item.category.toLowerCase().includes(normalizedQuery) ||
          item.source.toLowerCase().includes(normalizedQuery);
        const matchesCategory = categoryFilter === "Wszystkie" || item.category === categoryFilter;
        const matchesSource = sourceFilter === "Wszystkie" || item.source === sourceFilter;
        const matchesStatus = statusFilter === "Wszystkie" || (statusFilter === "Sprzedane" ? item.is_sold : !item.is_sold);
        const matchesPurchaseDate = isDateInRange(item.purchase_date, purchaseDateFrom, purchaseDateTo);
        const matchesSaleDate = isNullableDateInRange(item.sale_date, saleDateFrom, saleDateTo);
        return matchesQuery && matchesCategory && matchesSource && matchesStatus && matchesPurchaseDate && matchesSaleDate;
      })
      .sort((a, b) => sortItems(a, b, sortMode));
  }, [categoryFilter, items, purchaseDateFrom, purchaseDateTo, query, saleDateFrom, saleDateTo, sortMode, sourceFilter, statusFilter]);

  const resetFilters = () => {
    setQuery("");
    setCategoryFilter("Wszystkie");
    setSourceFilter("Wszystkie");
    setStatusFilter("Wszystkie");
    setPurchaseDateFrom("");
    setPurchaseDateTo("");
    setSaleDateFrom("");
    setSaleDateTo("");
    setSortMode("Najnowsze dodane");
  };

  const chartData = useMemo(() => {
    const buckets = new Map<Category, { cost: number; revenue: number }>();
    categories.forEach((category) => buckets.set(category, { cost: 0, revenue: 0 }));
    items.forEach((item) => {
      const bucket = buckets.get(item.category);
      if (!bucket) return;
      bucket.cost += Number(item.purchase_price);
      bucket.revenue += Number(item.sale_price ?? 0);
    });
    return Array.from(buckets.entries())
      .map(([label, value]) => ({ label, ...value }))
      .filter((entry) => entry.cost > 0 || entry.revenue > 0);
  }, [items]);

  const revenueGrowthData = useMemo(() => {
    const soldItems = items.filter((item) => item.is_sold && Number(item.sale_price ?? 0) > 0);
    const saleDates = new Set(soldItems.map((item) => item.sale_date).filter(Boolean));
    const purchaseDates = new Set(soldItems.map((item) => item.purchase_date).filter(Boolean));
    const dateField: "sale_date" | "purchase_date" = saleDates.size > 2 || purchaseDates.size <= 2 ? "sale_date" : "purchase_date";
    const buckets = new Map<string, number>();

    soldItems.forEach((item) => {
      const date = dateField === "sale_date" ? item.sale_date ?? item.purchase_date : item.purchase_date;
      buckets.set(date, (buckets.get(date) ?? 0) + Number(item.sale_price ?? 0));
    });

    let cumulative = 0;
    const points = Array.from(buckets.entries())
      .sort(([dateA], [dateB]) => dateA.localeCompare(dateB))
      .map(([date, revenue]) => {
        cumulative += revenue;
        return {
          date,
          revenue,
          cumulative
        };
      });

    return {
      points,
      mode: dateField === "sale_date" ? "dat sprzedazy" : "dat zakupu"
    };
  }, [items]);

  const selectedItem = useMemo(() => items.find((item) => item.id === editingId) ?? null, [editingId, items]);

  const startEditing = (item: InventoryItem) => {
    setEditingId(item.id);
    setEditForm(itemToForm(item));
    setConfirmDelete(false);
    setMessage(`Edytujesz: ${item.name}`);
  };

  const stopEditing = () => {
    setEditingId(null);
    setEditForm(emptyForm(todayIso()));
    setConfirmDelete(false);
    setMessage("Edycja anulowana.");
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const purchasePrice = parseMoney(form.purchasePrice);
    const salePrice = form.salePrice ? parseMoney(form.salePrice) : null;

    if (!form.name.trim() || Number.isNaN(purchasePrice)) {
      setMessage("Uzupelnij nazwe i poprawna cene zakupu.");
      return;
    }

    if (form.isSold && form.salePrice && Number.isNaN(salePrice)) {
      setMessage("Cena sprzedazy musi byc liczba.");
      return;
    }

    const payload: InventoryPayload = {
      name: form.name.trim(),
      category: form.category,
      purchase_price: purchasePrice,
      is_sold: form.isSold,
      sale_price: form.isSold ? salePrice : null,
      source: form.source,
      purchase_date: form.purchaseDate || todayIso(),
      sale_date: form.isSold ? form.saleDate || todayIso() : null
    };

    setSaving(true);
    try {
      const created = await createItem(payload);
      if (created) {
        setItems((current) => [created, ...current]);
      }
      setForm(emptyForm(todayIso()));
      setMessage("Przedmiot dodany do biblioteki.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Nie udalo sie zapisac przedmiotu.");
    } finally {
      setSaving(false);
    }
  };

  const handleEditSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!selectedItem) {
      setMessage("Wybierz produkt do edycji.");
      return;
    }

    const payload = formToPayload(editForm);
    if (!payload) {
      setMessage("Uzupelnij nazwe i poprawne ceny.");
      return;
    }

    setEditing(true);
    try {
      const updated = await updateItem(selectedItem.id, payload);
      if (updated) {
        setItems((current) => current.map((entry) => (entry.id === selectedItem.id ? updated : entry)));
        setEditForm(itemToForm(updated));
        setConfirmDelete(false);
      }
      setMessage("Zmiany zapisane w Supabase.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Nie udalo sie zapisac zmian.");
    } finally {
      setEditing(false);
    }
  };

  const handleDeleteSelected = async () => {
    if (!selectedItem) {
      setMessage("Wybierz produkt do usuniecia.");
      return;
    }

    if (!confirmDelete) {
      setConfirmDelete(true);
      setMessage("Kliknij ponownie, zeby potwierdzic usuniecie z bazy.");
      return;
    }

    setDeleting(true);
    try {
      await deleteItem(selectedItem.id);
      setItems((current) => current.filter((entry) => entry.id !== selectedItem.id));
      setEditingId(null);
      setEditForm(emptyForm(todayIso()));
      setConfirmDelete(false);
      setMessage("Produkt usuniety z bazy.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Nie udalo sie usunac produktu.");
    } finally {
      setDeleting(false);
    }
  };

  const toggleSold = async (item: InventoryItem) => {
    const nextSold = !item.is_sold;
    const payload = getSoldTogglePayload(item, nextSold);

    setItems((current) => current.map((entry) => (entry.id === item.id ? { ...entry, ...payload } : entry)));
    try {
      const updated = await updateItem(item.id, payload);
      if (updated) {
        setItems((current) => current.map((entry) => (entry.id === item.id ? updated : entry)));
        if (editingId === item.id) {
          setEditForm(itemToForm(updated));
        }
      }
      setMessage(nextSold ? "Oznaczono jako sprzedane." : "Przedmiot wrocil na stan.");
    } catch (error) {
      setItems((current) => current.map((entry) => (entry.id === item.id ? item : entry)));
      setMessage(error instanceof Error ? error.message : "Nie udalo sie zmienic statusu.");
    }
  };

  return (
    <main className="shell">
      <aside className="sidebar" aria-label="Nawigacja">
        <div className="brand">
          <span className="brand-mark">
            <Sparkles size={18} />
          </span>
          <span>Resale Monitor</span>
        </div>
        <nav className="nav-stack">
          <a className="nav-item active" href="#dashboard">
            <BarChart3 size={17} />
            Dashboard
          </a>
          <a className="nav-item" href="#add">
            <BadgePlus size={17} />
            Dodaj
          </a>
          <a className="nav-item" href="#library">
            <ShoppingBag size={17} />
            Produkty
          </a>
        </nav>
        <div className="sidebar-note">
          <span className="pulse" />
          Prywatny mini panel do trzymania kosztow, sprzedazy i magazynu w jednym miejscu.
        </div>
      </aside>

      <section className="workspace" id="dashboard">
        <header className="topbar">
          <div>
            <p className="date-line">{currentDate}</p>
            <h1>Monitoring biznesu z ciuchami</h1>
          </div>
          <button className="icon-button" onClick={refresh} title="Odswiez dane" type="button">
            <RefreshCw size={18} className={loading ? "spin" : ""} />
          </button>
        </header>

        <section className="month-overview" aria-label="Wyniki obecnego miesiaca">
          <div className="month-copy">
            <span className="month-kicker">{monthWindow.label}</span>
            <h2>Ten miesiac pod kontrola</h2>
            <p>
              Okres od {formatRangeDate(monthWindow.start)} do {formatRangeDate(monthWindow.end)}. Koszty sa liczone po dacie zakupu,
              a przychod i sprzedane sztuki po dacie sprzedazy.
            </p>
          </div>
          <div className="month-stats">
            <MonthStat label="Koszty miesiaca" value={formatCurrency(metrics.month.cost)} detail={`${metrics.month.purchased} kupionych`} />
            <MonthStat label="Przychod miesiaca" value={formatCurrency(metrics.month.revenue)} detail={`${metrics.month.sold} sprzedanych`} featured />
            <MonthStat label="Wynik miesiaca" value={formatCurrency(metrics.month.profit)} detail={`${metrics.month.availableChange >= 0 ? "+" : ""}${metrics.month.availableChange} netto na stanie`} />
          </div>
        </section>

        <section className="kpi-grid" aria-label="Najwazniejsze liczby">
          <MetricCard icon={CircleDollarSign} label="Koszt magazynu" value={formatCurrency(metrics.totalCost)} detail="Suma cen zakupu" />
          <MetricCard icon={TrendingUp} label="Przychod ze sprzedazy" value={formatCurrency(metrics.revenue)} detail="Tylko sprzedane sztuki" />
          <MetricCard icon={ShoppingBag} label="Produkty ogolem" value={metrics.totalProducts.toString()} detail={`${metrics.available} aktywnych na stanie`} />
          <MetricCard icon={PackageCheck} label="Sprzedane ogolem" value={metrics.sold.toString()} detail={`${metrics.averageMargin}% sredniej marzy`} />
        </section>

        <section className="split-grid">
          <article className="panel chart-panel">
            <div className="panel-head">
              <div>
                <h2>Zysk i obrot</h2>
                <p>{formatCurrency(metrics.profit)} zysku z zamknietych sprzedazy</p>
              </div>
              <span className={metrics.profit >= 0 ? "signal positive" : "signal negative"}>{metrics.profit >= 0 ? "na plusie" : "do poprawy"}</span>
            </div>
            <BarChart data={chartData} />
          </article>

          <article className="panel growth-panel">
            <div className="panel-head">
              <div>
                <h2>Wzrost przychodow</h2>
                <p>Skumulowany przychod wedlug {revenueGrowthData.mode}</p>
              </div>
              <span className="signal positive">{formatCurrency(metrics.revenue)}</span>
            </div>
            <RevenueGrowthChart data={revenueGrowthData.points} />
          </article>
        </section>

        <section className="panel add-card" id="add">
          <div className="panel-head add-head">
            <div>
              <h2>Dodaj przedmiot</h2>
              <p>Osobna karta do szybkiego wpisywania zakupow i zamknietych sprzedazy</p>
            </div>
            <span className="count-chip">Supabase live</span>
          </div>
          <form className="add-form" onSubmit={handleSubmit}>
            <label className="wide-field">
              Nazwa
              <input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="np. Bluza Nike vintage" />
            </label>
            <label>
              Kategoria
              <select value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value as Category })}>
                {categories.map((category) => (
                  <option key={category}>{category}</option>
                ))}
              </select>
            </label>
            <label>
              Zrodlo
              <select value={form.source} onChange={(event) => setForm({ ...form, source: event.target.value as Source })}>
                {sources.map((source) => (
                  <option key={source}>{source}</option>
                ))}
              </select>
            </label>
            <label>
              Cena zakupu
              <input inputMode="decimal" value={form.purchasePrice} onChange={(event) => setForm({ ...form, purchasePrice: event.target.value })} placeholder="89,00" />
            </label>
            <label>
              Data zakupu
              <input type="date" value={form.purchaseDate} onChange={(event) => setForm({ ...form, purchaseDate: event.target.value })} />
            </label>

            <label className="toggle-row">
              <span>
                <strong>Czy sprzedane?</strong>
                <small>Pokaz cene i date sprzedazy</small>
              </span>
              <input
                checked={form.isSold}
                onChange={(event) =>
                  setForm({
                    ...form,
                    isSold: event.target.checked,
                    saleDate: event.target.checked ? todayIso() : form.saleDate,
                    salePrice: event.target.checked ? form.salePrice : ""
                  })
                }
                type="checkbox"
              />
            </label>

            {form.isSold ? (
              <>
                <label>
                  Cena sprzedazy
                  <input inputMode="decimal" value={form.salePrice} onChange={(event) => setForm({ ...form, salePrice: event.target.value })} placeholder="149,00" />
                </label>
                <label>
                  Data sprzedazy
                  <input type="date" value={form.saleDate} onChange={(event) => setForm({ ...form, saleDate: event.target.value })} />
                </label>
              </>
            ) : null}

            <button className="primary-button" disabled={saving} type="submit">
              <BadgePlus size={18} />
              {saving ? "Zapisuje..." : "Dodaj do biblioteki"}
            </button>
            <p className="form-message">{message}</p>
          </form>
        </section>

        <section className="content-grid">
          <article className="library-section" id="library">
            <div className="panel-head library-head">
              <div>
                <h2>Biblioteka produktow</h2>
                <p>Kliknij karte, zeby edytowac dane w Supabase</p>
              </div>
              <span className="count-chip">{filteredItems.length} pozycji</span>
            </div>

            <div className="filters">
              <label className="search-field">
                <Search size={17} />
                <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Nazwa, kategoria lub zrodlo" />
              </label>
              <label className="filter-select">
                Kategoria
                <select value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value as Category | "Wszystkie")}>
                  <option>Wszystkie</option>
                  {categories.map((category) => (
                    <option key={category}>{category}</option>
                  ))}
                </select>
              </label>
              <label className="filter-select">
                Zrodlo
                <select value={sourceFilter} onChange={(event) => setSourceFilter(event.target.value as Source | "Wszystkie")}>
                  <option>Wszystkie</option>
                  {sources.map((source) => (
                    <option key={source}>{source}</option>
                  ))}
                </select>
              </label>
              <div className="segmented" role="group" aria-label="Status">
                {statusOptions.map((option) => (
                  <button key={option} className={statusFilter === option ? "selected" : ""} onClick={() => setStatusFilter(option)} type="button">
                    {option}
                  </button>
                ))}
              </div>
            </div>
            <div className="advanced-filters" aria-label="Filtry po datach i sortowaniu">
              <label>
                <CalendarDays size={15} />
                Zakup od
                <input
                  type="date"
                  value={purchaseDateFrom}
                  onChange={(event) => setPurchaseDateFrom(event.currentTarget.value)}
                  onInput={(event) => setPurchaseDateFrom(event.currentTarget.value)}
                />
              </label>
              <label>
                <CalendarDays size={15} />
                Zakup do
                <input
                  type="date"
                  value={purchaseDateTo}
                  onChange={(event) => setPurchaseDateTo(event.currentTarget.value)}
                  onInput={(event) => setPurchaseDateTo(event.currentTarget.value)}
                />
              </label>
              <label>
                <CalendarDays size={15} />
                Sprzedaz od
                <input
                  type="date"
                  value={saleDateFrom}
                  onChange={(event) => setSaleDateFrom(event.currentTarget.value)}
                  onInput={(event) => setSaleDateFrom(event.currentTarget.value)}
                />
              </label>
              <label>
                <CalendarDays size={15} />
                Sprzedaz do
                <input
                  type="date"
                  value={saleDateTo}
                  onChange={(event) => setSaleDateTo(event.currentTarget.value)}
                  onInput={(event) => setSaleDateTo(event.currentTarget.value)}
                />
              </label>
              <label className="sort-filter">
                Sortuj
                <select value={sortMode} onChange={(event) => setSortMode(event.target.value as SortMode)}>
                  {sortOptions.map((option) => (
                    <option key={option}>{option}</option>
                  ))}
                </select>
              </label>
              <button className="reset-filters" onClick={resetFilters} type="button">
                <RotateCcw size={15} />
                Reset
              </button>
            </div>

            {selectedItem ? (
              <section className="edit-card" aria-label="Edycja produktu">
                <div className="panel-head add-head">
                  <div>
                    <h2>Edytuj przedmiot</h2>
                    <p>{selectedItem.name}</p>
                  </div>
                  <button className="ghost-button" onClick={stopEditing} type="button">
                    Anuluj
                  </button>
                </div>
                <form className="add-form edit-form" onSubmit={handleEditSubmit}>
                  <label className="wide-field">
                    Nazwa
                    <input value={editForm.name} onChange={(event) => setEditForm({ ...editForm, name: event.target.value })} />
                  </label>
                  <label>
                    Kategoria
                    <select value={editForm.category} onChange={(event) => setEditForm({ ...editForm, category: event.target.value as Category })}>
                      {categories.map((category) => (
                        <option key={category}>{category}</option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Zrodlo
                    <select value={editForm.source} onChange={(event) => setEditForm({ ...editForm, source: event.target.value as Source })}>
                      {sources.map((source) => (
                        <option key={source}>{source}</option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Cena zakupu
                    <input inputMode="decimal" value={editForm.purchasePrice} onChange={(event) => setEditForm({ ...editForm, purchasePrice: event.target.value })} />
                  </label>
                  <label>
                    Data zakupu
                    <input type="date" value={editForm.purchaseDate} onChange={(event) => setEditForm({ ...editForm, purchaseDate: event.target.value })} />
                  </label>
                  <label className="toggle-row">
                    <span>
                      <strong>Czy sprzedane?</strong>
                      <small>Aktualizuje status produktu</small>
                    </span>
                    <input
                      checked={editForm.isSold}
                      onChange={(event) =>
                        setEditForm({
                          ...editForm,
                          isSold: event.target.checked,
                          saleDate: event.target.checked ? editForm.saleDate || todayIso() : editForm.saleDate,
                          salePrice: event.target.checked ? editForm.salePrice : ""
                        })
                      }
                      type="checkbox"
                    />
                  </label>
                  {editForm.isSold ? (
                    <>
                      <label>
                        Cena sprzedazy
                        <input inputMode="decimal" value={editForm.salePrice} onChange={(event) => setEditForm({ ...editForm, salePrice: event.target.value })} />
                      </label>
                      <label>
                        Data sprzedazy
                        <input type="date" value={editForm.saleDate} onChange={(event) => setEditForm({ ...editForm, saleDate: event.target.value })} />
                      </label>
                    </>
                  ) : null}
                  <button className={`danger-button ${confirmDelete ? "confirming" : ""}`} disabled={deleting || editing} onClick={handleDeleteSelected} type="button">
                    <Trash2 size={17} />
                    {deleting ? "Usuwam..." : confirmDelete ? "Potwierdz usuniecie" : "Usun z bazy"}
                  </button>
                  {confirmDelete ? (
                    <button
                      className="ghost-button"
                      onClick={() => {
                        setConfirmDelete(false);
                        setMessage("Usuwanie anulowane.");
                      }}
                      type="button"
                    >
                      Nie usuwaj
                    </button>
                  ) : null}
                  <button className="primary-button" disabled={editing} type="submit">
                    <CheckCircle2 size={18} />
                    {editing ? "Zapisuje..." : "Zapisz zmiany"}
                  </button>
                  <p className="form-message">{message}</p>
                </form>
              </section>
            ) : null}

            {filteredItems.length === 0 ? (
              <div className="empty-state product-empty">{loading ? "Laduje dane..." : "Brak pasujacych przedmiotow. Dodaj pierwszy zakup w karcie Dodaj przedmiot."}</div>
            ) : (
              <div className="product-grid" role="list" aria-label="Produkty">
                {filteredItems.map((item) => (
                  <ProductCard key={item.id} item={item} selected={editingId === item.id} onSelect={startEditing} onToggleSold={toggleSold} />
                ))}
              </div>
            )}
          </article>

        </section>
      </section>
    </main>
  );
}

function itemToForm(item: InventoryItem): FormState {
  return {
    name: item.name,
    category: item.category,
    purchasePrice: String(Number(item.purchase_price)),
    isSold: item.is_sold,
    salePrice: item.sale_price === null ? "" : String(Number(item.sale_price)),
    source: item.source,
    purchaseDate: item.purchase_date,
    saleDate: item.sale_date ?? todayIso()
  };
}

function formToPayload(form: FormState): InventoryPayload | null {
  const purchasePrice = parseMoney(form.purchasePrice);
  const salePrice = form.salePrice ? parseMoney(form.salePrice) : null;

  if (!form.name.trim() || Number.isNaN(purchasePrice) || (form.isSold && form.salePrice && Number.isNaN(salePrice))) {
    return null;
  }

  return {
    name: form.name.trim(),
    category: form.category,
    purchase_price: purchasePrice,
    is_sold: form.isSold,
    sale_price: form.isSold ? salePrice : null,
    source: form.source,
    purchase_date: form.purchaseDate || todayIso(),
    sale_date: form.isSold ? form.saleDate || todayIso() : null
  };
}

function getSoldTogglePayload(item: InventoryItem, nextSold: boolean): Partial<InventoryPayload> {
  return {
    is_sold: nextSold,
    sale_date: nextSold ? item.sale_date ?? todayIso() : null,
    sale_price: nextSold ? item.sale_price ?? Number(item.purchase_price) : null
  };
}

function MetricCard({ icon: Icon, label, value, detail }: { icon: typeof CircleDollarSign; label: string; value: string; detail: string }) {
  return (
    <article className="metric-card">
      <div className="metric-icon">
        <Icon size={19} />
      </div>
      <p>{label}</p>
      <strong>{value}</strong>
      <span>{detail}</span>
    </article>
  );
}

function MonthStat({ label, value, detail, featured = false }: { label: string; value: string; detail: string; featured?: boolean }) {
  return (
    <article className={`month-stat ${featured ? "featured" : ""}`}>
      <p>{label}</p>
      <strong>{value}</strong>
      <span>{detail}</span>
    </article>
  );
}

function ProductIcon({ category }: { category: Category }) {
  const Icon = categoryIcons[category] ?? PackageOpen;

  return (
    <span className="product-icon" aria-hidden="true">
      <Icon size={18} />
    </span>
  );
}

function ProductCard({
  item,
  selected,
  onSelect,
  onToggleSold
}: {
  item: InventoryItem;
  selected: boolean;
  onSelect: (item: InventoryItem) => void;
  onToggleSold: (item: InventoryItem) => Promise<void>;
}) {
  const purchasePrice = Number(item.purchase_price);
  const salePrice = Number(item.sale_price ?? 0);
  const profit = item.is_sold ? salePrice - purchasePrice : null;
  const themeStyle = sourceStyle(item.source);
  const handleKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onSelect(item);
    }
  };

  return (
    <article
      className={`product-card ${item.is_sold ? "is-sold" : ""} ${selected ? "is-selected" : ""}`}
      style={themeStyle}
      onClick={() => onSelect(item)}
      onKeyDown={handleKeyDown}
      role="button"
      tabIndex={0}
    >
      <div className="product-card-top">
        <ProductIcon category={item.category} />
        <span className={`product-state ${item.is_sold ? "sold" : ""}`}>{item.is_sold ? "Sprzedane" : "Na stanie"}</span>
      </div>

      <h3>{item.name}</h3>

      <div className="product-meta">
        <span>{item.category}</span>
        <span className="source-chip">{item.source}</span>
        <span>{new Date(item.purchase_date).toLocaleDateString("pl-PL")}</span>
      </div>

      <div className="product-money">
        <span>
          <small>Zakup</small>
          <strong>{formatCurrency(purchasePrice)}</strong>
        </span>
        <span>
          <small>Sprzedaz</small>
          <strong>{item.sale_price ? formatCurrency(salePrice) : "-"}</strong>
        </span>
      </div>

      <div className="product-footer">
        <span className={profit === null ? "profit-chip muted" : profit >= 0 ? "profit-chip positive" : "profit-chip negative"}>
          {profit === null ? "W magazynie" : `${profit >= 0 ? "+" : ""}${formatCurrency(profit)}`}
        </span>
        <button
          className={`status-toggle ${item.is_sold ? "sold" : ""}`}
          onClick={(event) => {
            event.stopPropagation();
            void onToggleSold(item);
          }}
          type="button"
        >
          <CheckCircle2 size={15} />
          {item.is_sold ? "Sprzedane" : "Na stanie"}
        </button>
      </div>
    </article>
  );
}

function BarChart({ data }: { data: Array<{ label: string; cost: number; revenue: number }> }) {
  const max = Math.max(1, ...data.map((entry) => Math.max(entry.cost, entry.revenue)));

  if (data.length === 0) {
    return <div className="chart-empty">Dodaj produkty, a tutaj pojawi sie porownanie kosztu i przychodu.</div>;
  }

  return (
    <div className="bars" aria-label="Wykres kosztow i przychodow wedlug kategorii">
      {data.map((entry) => (
        <div className="bar-group" key={entry.label}>
          <div className="bar-track">
            <span className="bar cost" style={{ height: `${Math.max(5, (entry.cost / max) * 100)}%` }} title={`Koszt: ${formatCurrency(entry.cost)}`} />
            <span className="bar revenue" style={{ height: `${Math.max(5, (entry.revenue / max) * 100)}%` }} title={`Przychod: ${formatCurrency(entry.revenue)}`} />
          </div>
          <small>{entry.label}</small>
        </div>
      ))}
    </div>
  );
}

function RevenueGrowthChart({ data }: { data: Array<{ date: string; revenue: number; cumulative: number }> }) {
  if (data.length === 0) {
    return <div className="chart-empty small">Dodaj sprzedane produkty, a tutaj pojawi sie wzrost przychodow.</div>;
  }

  const max = Math.max(1, ...data.map((entry) => entry.cumulative));
  const chartWidth = 360;
  const chartHeight = 168;
  const left = 18;
  const right = 18;
  const top = 18;
  const bottom = 24;
  const innerWidth = chartWidth - left - right;
  const innerHeight = chartHeight - top - bottom;
  const points = data.map((entry, index) => {
    const x = data.length === 1 ? chartWidth / 2 : left + (index / (data.length - 1)) * innerWidth;
    const y = top + innerHeight - (entry.cumulative / max) * innerHeight;
    return { ...entry, x, y };
  });
  const linePoints = points.map((point) => `${point.x},${point.y}`).join(" ");
  const areaPoints = `${left},${top + innerHeight} ${linePoints} ${chartWidth - right},${top + innerHeight}`;
  const latest = data[data.length - 1]!;
  const previous = data.length > 1 ? data[data.length - 2]! : null;
  const delta = previous ? latest.cumulative - previous.cumulative : latest.cumulative;

  return (
    <div className="growth-chart" aria-label="Diagram wzrostu przychodow">
      <div className="growth-summary">
        <span>
          <small>Skumulowane</small>
          <strong>{formatCurrency(latest.cumulative)}</strong>
        </span>
        <span>
          <small>Ostatni wzrost</small>
          <strong>+{formatCurrency(delta)}</strong>
        </span>
      </div>

      <svg className="growth-svg" viewBox={`0 0 ${chartWidth} ${chartHeight}`} role="img" aria-label="Skumulowany przychod w czasie">
        <defs>
          <linearGradient id="growthArea" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0%" stopColor="#ff4d93" stopOpacity="0.36" />
            <stop offset="58%" stopColor="#5ce4ff" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0.04" />
          </linearGradient>
          <linearGradient id="growthLine" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0%" stopColor="#17131b" />
            <stop offset="48%" stopColor="#ff4d93" />
            <stop offset="100%" stopColor="#5ce4ff" />
          </linearGradient>
        </defs>
        <line className="growth-grid" x1={left} x2={chartWidth - right} y1={top + innerHeight} y2={top + innerHeight} />
        <line className="growth-grid faint" x1={left} x2={chartWidth - right} y1={top + innerHeight * 0.5} y2={top + innerHeight * 0.5} />
        <polygon className="growth-area" points={areaPoints} />
        <polyline className="growth-line" points={linePoints} />
        {points.map((point) => (
          <circle key={`${point.date}-${point.cumulative}`} className="growth-dot" cx={point.x} cy={point.y} r="4" />
        ))}
      </svg>

      <div className="growth-labels">
        <span>{formatChartDate(data[0]!.date)}</span>
        <span>{formatChartDate(latest.date)}</span>
      </div>
    </div>
  );
}

function formatChartDate(date: string) {
  return new Date(date).toLocaleDateString("pl-PL", {
    month: "short",
    year: "2-digit"
  });
}
