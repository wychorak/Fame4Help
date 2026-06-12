export const categories = [
  "Koszulki",
  "Longsleeve",
  "Jersey",
  "Bluzy",
  "Swetry",
  "Topy",
  "Koszule",
  "Spodnie",
  "Jeansy",
  "Cargo",
  "Spodenki",
  "Buty",
  "Kurtki",
  "Czapki",
  "Akcesoria",
  "Inne"
] as const;
export const sources = ["Kakobuy", "Temu", "AliExpress", "Secondhand"] as const;

export type Category = (typeof categories)[number];
export type Source = (typeof sources)[number];

export type InventoryItem = {
  id: string;
  name: string;
  category: Category;
  purchase_price: number;
  is_sold: boolean;
  sale_price: number | null;
  source: Source;
  purchase_date: string;
  sale_date: string | null;
  created_at: string;
};

export type InventoryPayload = {
  name: string;
  category: Category;
  purchase_price: number;
  is_sold: boolean;
  sale_price: number | null;
  source: Source;
  purchase_date: string;
  sale_date: string | null;
};

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

const headers = {
  apikey: publishableKey ?? "",
  Authorization: `Bearer ${publishableKey ?? ""}`,
  "Content-Type": "application/json"
};

const endpoint = `${supabaseUrl}/rest/v1/resale_items`;

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  if (!supabaseUrl || !publishableKey) {
    throw new Error("Brakuje NEXT_PUBLIC_SUPABASE_URL albo NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY.");
  }

  const response = await fetch(`${endpoint}${path}`, {
    ...init,
    headers: {
      ...headers,
      ...(init?.headers ?? {})
    }
  });

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(errorBody || `Supabase request failed: ${response.status}`);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

export async function loadItems() {
  return request<InventoryItem[]>("?select=*&order=created_at.desc");
}

export async function createItem(payload: InventoryPayload) {
  const rows = await request<InventoryItem[]>("?select=*", {
    method: "POST",
    headers: { Prefer: "return=representation" },
    body: JSON.stringify(payload)
  });
  return rows[0];
}

export async function updateItem(id: string, payload: Partial<InventoryPayload>) {
  const rows = await request<InventoryItem[]>(`?id=eq.${encodeURIComponent(id)}&select=*`, {
    method: "PATCH",
    headers: { Prefer: "return=representation" },
    body: JSON.stringify(payload)
  });
  return rows[0];
}

export async function deleteItem(id: string) {
  await request<void>(`?id=eq.${encodeURIComponent(id)}`, {
    method: "DELETE"
  });
}

export function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

export function formatCurrency(value: number) {
  return new Intl.NumberFormat("pl-PL", {
    style: "currency",
    currency: "PLN",
    maximumFractionDigits: 0
  }).format(value);
}

export function parseMoney(value: string) {
  return Number(value.replace(",", "."));
}
