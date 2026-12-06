// Predefined, SELECT-only business reads for AI. The caller passes a user-scoped
// database client, so existing row access rules still apply.
type Row = Record<string, unknown>;
type QueryResult = PromiseLike<{ data: Row[] | null; error: { message: string } | null }>;
export type ReadClient = { from: (table: string) => any };

export const IST = "Asia/Kolkata";
export function istDate(d = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: IST, year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
}
const DATE = /^\d{4}-\d{2}-\d{2}$/;
export function normalizeRange(from?: unknown, to?: unknown) {
  const today = istDate();
  const f = typeof from === "string" && DATE.test(from) ? from : today;
  const t = typeof to === "string" && DATE.test(to) ? to : f;
  if (f > t) throw new Error("from date must be before to date");
  return { from: f, to: t, startTs: `${f}T00:00:00+05:30`, endTs: `${t}T23:59:59.999+05:30` };
}
const num = (v: unknown) => Math.round(Number(v ?? 0) * 100) / 100;
const sum = (rows: Row[], k: string) => num(rows.reduce((s, r) => s + Number(r[k] ?? 0), 0));
const lim = (v: unknown, d: number, max = 100) => Math.min(Math.max(Math.floor(Number(v) || d), 1), max);

async function all(build: (from: number, to: number) => QueryResult, cap = 20000) {
  const out: Row[] = [];
  for (let i = 0; i < cap; i += 1000) {
    const { data, error } = await build(i, i + 999);
    if (error) throw new Error(`Database read failed: ${error.message}`);
    out.push(...(data ?? []));
    if (!data || data.length < 1000) break;
  }
  return out;
}
const shopName = (r: Row) => ((r["shops"] as Row | null)?.["name"] as string) ?? "Unknown shop";
const ageDays = (billDate: string) => Math.floor((Date.parse(istDate() + "T00:00:00Z") - Date.parse(billDate + "T00:00:00Z")) / 86400000);

export const AI_TOOLS = [
  { name: "business_summary", description: "Billing, actual collections by payment mode, current outstanding, bill status counts and returns for an IST date range (YYYY-MM-DD). Omit dates for today.", parameters: { type: "object", properties: { from: { type: "string" }, to: { type: "string" } }, additionalProperties: false } },
  { name: "period_trend", description: "Billing vs actual collections grouped by day or month for a date range.", parameters: { type: "object", properties: { from: { type: "string" }, to: { type: "string" }, group: { type: "string", enum: ["day", "month"] } }, required: ["from", "to"], additionalProperties: false } },
  { name: "outstanding_by_shop", description: "Shops ranked by current outstanding balance with oldest unpaid bill age. min_age_days filters overdue bills.", parameters: { type: "object", properties: { limit: { type: "number" }, min_age_days: { type: "number" } }, additionalProperties: false } },
  { name: "collections_by_employee", description: "Actual collections per driver/salesman/owner with payment-mode split for a date range.", parameters: { type: "object", properties: { from: { type: "string" }, to: { type: "string" } }, required: ["from", "to"], additionalProperties: false } },
  { name: "shop_history", description: "Find shops by partial name or mobile and show their bills, payments and balance.", parameters: { type: "object", properties: { query: { type: "string" }, limit: { type: "number" } }, required: ["query"], additionalProperties: false } },
  { name: "list_bills", description: "List bills filtered by status (unpaid, partial, paid, returned), bill date range and limit.", parameters: { type: "object", properties: { status: { type: "string", enum: ["unpaid", "partial", "paid", "returned", "any"] }, from: { type: "string" }, to: { type: "string" }, limit: { type: "number" } }, additionalProperties: false } },
  { name: "payment_requests_and_unallocated", description: "Payment correction/void requests with status, plus without-bill payments and their unallocated remainder.", parameters: { type: "object", properties: { status: { type: "string", enum: ["pending", "approved", "rejected", "any"] } }, additionalProperties: false } },
] as const;
export type AiToolName = (typeof AI_TOOLS)[number]["name"];

export async function runAiTool(db: ReadClient, name: string, args: Row): Promise<unknown> {
  switch (name) {
    case "business_summary": {
      const r = normalizeRange(args["from"], args["to"]);
      const [bills, pays, open] = await Promise.all([
        all((a, b) => db.from("bills").select("amount,status,is_returned").gte("bill_date", r.from).lte("bill_date", r.to).order("id").range(a, b)),
        all((a, b) => db.from("payments").select("amount,mode").eq("is_void", false).gte("paid_at", r.startTs).lte("paid_at", r.endTs).order("id").range(a, b)),
        all((a, b) => db.from("bills").select("balance").eq("is_returned", false).gt("balance", 0).order("id").range(a, b)),
      ]);
      const active = bills.filter((x) => !x["is_returned"]);
      const byMode: Record<string, number> = {};
      for (const p of pays) byMode[String(p["mode"])] = num((byMode[String(p["mode"])] ?? 0) + Number(p["amount"]));
      const status: Record<string, number> = {};
      for (const b of bills) { const s = b["is_returned"] ? "returned" : String(b["status"]); status[s] = (status[s] ?? 0) + 1; }
      return { period: r.from === r.to ? r.from : `${r.from} to ${r.to}`, billing_total: sum(active, "amount"), bills_count: active.length, returned_bills_value: sum(bills.filter((x) => x["is_returned"]), "amount"), actual_collection_total: sum(pays, "amount"), payments_count: pays.length, collection_by_mode: byMode, bill_status_counts_in_period: status, current_total_outstanding_all_time: sum(open, "balance"), open_bills_all_time: open.length, profit: "Unavailable: no cost or purchase data exists." };
    }
    case "period_trend": {
      const r = normalizeRange(args["from"], args["to"]);
      const month = args["group"] === "month";
      const [bills, pays] = await Promise.all([
        all((a, b) => db.from("bills").select("amount,bill_date").eq("is_returned", false).gte("bill_date", r.from).lte("bill_date", r.to).order("id").range(a, b)),
        all((a, b) => db.from("payments").select("amount,paid_at").eq("is_void", false).gte("paid_at", r.startTs).lte("paid_at", r.endTs).order("id").range(a, b)),
      ]);
      const m = new Map<string, { period: string; billing: number; collection: number }>();
      const key = (d: string) => (month ? d.slice(0, 7) : d);
      const get = (k: string) => m.get(k) ?? m.set(k, { period: k, billing: 0, collection: 0 }).get(k)!;
      for (const b of bills) get(key(String(b["bill_date"]))).billing += Number(b["amount"]);
      for (const p of pays) get(key(istDate(new Date(String(p["paid_at"]))))).collection += Number(p["amount"]);
      return { from: r.from, to: r.to, rows: [...m.values()].sort((a, b) => a.period.localeCompare(b.period)).slice(-120).map((x) => ({ ...x, billing: num(x.billing), collection: num(x.collection) })) };
    }
    case "outstanding_by_shop": {
      const minAge = Math.max(0, Number(args["min_age_days"]) || 0);
      const bills = await all((a, b) => db.from("bills").select("shop_id,balance,bill_date,shops(name,mobile_number,phone,area)").eq("is_returned", false).gt("balance", 0).order("id").range(a, b));
      const m = new Map<string, { shop: string; mobile: unknown; area: unknown; outstanding: number; open_bills: number; oldest_bill_age_days: number }>();
      for (const b of bills) {
        const age = ageDays(String(b["bill_date"])); if (age < minAge) continue;
        const s = b["shops"] as Row | null; const k = String(b["shop_id"]);
        const e = m.get(k) ?? { shop: shopName(b), mobile: s?.["mobile_number"] ?? s?.["phone"] ?? null, area: s?.["area"] ?? null, outstanding: 0, open_bills: 0, oldest_bill_age_days: 0 };
        e.outstanding = num(e.outstanding + Number(b["balance"])); e.open_bills++; e.oldest_bill_age_days = Math.max(e.oldest_bill_age_days, age); m.set(k, e);
      }
      const rows = [...m.values()].sort((a, b) => b.outstanding - a.outstanding);
      return { as_of: istDate(), min_age_days: minAge, shops_count: rows.length, total: num(rows.reduce((s, x) => s + x.outstanding, 0)), top: rows.slice(0, lim(args["limit"], 10)) };
    }
    case "collections_by_employee": {
      const r = normalizeRange(args["from"], args["to"]);
      const pays = await all((a, b) => db.from("payments").select("amount,mode,employee_id,employee_name,employee_role").eq("is_void", false).gte("paid_at", r.startTs).lte("paid_at", r.endTs).order("id").range(a, b));
      const m = new Map<string, Row & { total: number; count: number }>();
      for (const p of pays) {
        const k = String(p["employee_id"]); const e = m.get(k) ?? { name: p["employee_name"] || "Team member", role: p["employee_role"], total: 0, count: 0 };
        e.total = num(e.total + Number(p["amount"])); e.count++; const mode = String(p["mode"]); e[mode] = num(Number(e[mode] ?? 0) + Number(p["amount"])); m.set(k, e);
      }
      return { from: r.from, to: r.to, employees: [...m.values()].sort((a, b) => b.total - a.total) };
    }
    case "shop_history": {
      const q = String(args["query"] ?? "").replace(/[%,()*]/g, " ").trim().slice(0, 60);
      if (q.length < 2) throw new Error("Search needs at least 2 characters");
      const { data: shops, error } = await db.from("shops").select("id,name,area,mobile_number,phone").or(`name.ilike.%${q}%,mobile_number.ilike.%${q}%,phone.ilike.%${q}%`).limit(5);
      if (error) throw new Error(`Database read failed: ${error.message}`);
      const n = lim(args["limit"], 15, 50);
      return { matches: await Promise.all((shops ?? []).map(async (s: Row) => {
        const [b, p] = await Promise.all([
          db.from("bills").select("bill_number,bill_date,amount,paid_amount,balance,status,is_returned").eq("shop_id", s["id"]).order("bill_date", { ascending: false }).limit(n),
          db.from("payments").select("amount,mode,paid_at,employee_name,is_void,bill_id,bills(bill_number),payment_allocations(amount,bills(bill_number))").eq("shop_id", s["id"]).order("paid_at", { ascending: false }).limit(n),
        ]);
        if (b.error || p.error) throw new Error("Database read failed");
        const bills = (b.data ?? []) as Row[];
        return { shop: s["name"], area: s["area"], mobile: s["mobile_number"] ?? s["phone"], recent_bills: bills, recent_payments: p.data, outstanding_of_listed_bills: sum(bills.filter((x) => !x["is_returned"]), "balance") };
      })) };
    }
    case "list_bills": {
      const n = lim(args["limit"], 20);
      let q = db.from("bills").select("bill_number,bill_date,amount,paid_amount,balance,status,is_returned,shops(name)", { count: "exact" });
      const st = args["status"];
      if (st === "returned") q = q.eq("is_returned", true);
      else if (st === "unpaid" || st === "partial" || st === "paid") q = q.eq("is_returned", false).eq("status", st);
      if (typeof args["from"] === "string" && DATE.test(args["from"])) q = q.gte("bill_date", args["from"]);
      if (typeof args["to"] === "string" && DATE.test(args["to"])) q = q.lte("bill_date", args["to"]);
      const { data, error, count } = await q.order("bill_date", { ascending: true }).limit(n);
      if (error) throw new Error(`Database read failed: ${error.message}`);
      return { total_matching: count, shown: (data ?? []).map((b: Row) => ({ ...b, shops: undefined, shop: shopName(b), age_days: ageDays(String(b["bill_date"])) })) };
    }
    case "payment_requests_and_unallocated": {
      let q = db.from("payment_corrections").select("status,reason,void_payment,new_amount,new_mode,requested_by_name,created_at,reviewed_at,payments(amount,mode,paid_at,shops(name))");
      if (args["status"] && args["status"] !== "any") q = q.eq("status", args["status"]);
      const [c, u] = await Promise.all([
        q.order("created_at", { ascending: false }).limit(30),
        db.from("payments").select("amount,paid_at,employee_name,shops(name),payment_allocations(amount)").is("bill_id", null).eq("is_void", false).order("paid_at", { ascending: false }).limit(100),
      ]);
      if (c.error || u.error) throw new Error("Database read failed");
      const without = ((u.data ?? []) as Row[]).map((p) => { const al = sum((p["payment_allocations"] as Row[]) ?? [], "amount"); return { shop: shopName(p), amount: num(p["amount"]), allocated: al, unallocated: num(Number(p["amount"]) - al), paid_at: p["paid_at"], employee: p["employee_name"] }; });
      return { correction_requests: c.data, without_bill_payments: without, total_unallocated: num(without.reduce((s, x) => s + x.unallocated, 0)) };
    }
    default:
      throw new Error("Unknown or unauthorised tool");
  }
}
