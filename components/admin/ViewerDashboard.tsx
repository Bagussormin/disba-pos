import React, { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "../../lib/supabase";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import { Eye, LogOut, RefreshCw } from "lucide-react";

/**
 * Dashboard pemantauan penjualan untuk role "viewer" (pemilik).
 * HANYA MEMBACA: halaman ini tidak punya satu pun aksi tulis
 * (tanpa insert, update, atau delete) dan tidak memuat menu admin.
 */

type Period = "TODAY" | "7D" | "30D" | "MONTH";

interface SaleRow {
  id: number | string;
  created_at: string;
  receipt_no: string | null;
  cashier: string | null;
  table_name: string | null;
  payment_method: string | null;
  total: number | string | null;
  items: unknown;
}

interface ParsedItem {
  name: string;
  qty: number;
  price: number;
}

const PERIODS: { key: Period; label: string }[] = [
  { key: "TODAY", label: "HARI INI" },
  { key: "7D", label: "7 HARI" },
  { key: "30D", label: "30 HARI" },
  { key: "MONTH", label: "BULAN INI" },
];

const PAGE_SIZE = 1000;
const MAX_ROWS = 10000;

const rupiah = (value: number) =>
  `Rp ${Math.round(value).toLocaleString("id-ID")}`;

const pad = (n: number) => String(n).padStart(2, "0");

const startOfPeriod = (period: Period): Date => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  if (period === "7D") d.setDate(d.getDate() - 6);
  else if (period === "30D") d.setDate(d.getDate() - 29);
  else if (period === "MONTH") d.setDate(1);
  return d;
};

const parseItems = (raw: unknown): ParsedItem[] => {
  let list: unknown = raw;

  if (typeof raw === "string") {
    try {
      list = JSON.parse(raw);
    } catch {
      return [];
    }
  }

  if (!Array.isArray(list)) return [];

  return list.map((item: any) => ({
    name: String(item?.name ?? item?.menu_name ?? "Tanpa nama"),
    qty: Number(item?.qty ?? item?.quantity ?? 1) || 0,
    price: Number(item?.price ?? item?.selling_price ?? 0) || 0,
  }));
};

export default function ViewerDashboard() {
  const tenantId =
    typeof window !== "undefined"
      ? (localStorage.getItem("tenant_id") || "").trim()
      : "";
  const tenantName =
    typeof window !== "undefined"
      ? localStorage.getItem("tenant_name") || tenantId
      : "";
  const username =
    typeof window !== "undefined" ? localStorage.getItem("username") || "" : "";

  const [period, setPeriod] = useState<Period>("TODAY");
  const [rows, setRows] = useState<SaleRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null);
  const [truncated, setTruncated] = useState(false);

  const fetchSales = useCallback(async () => {
    if (!tenantId) {
      setError("Perangkat belum terikat ke outlet. Login outlet terlebih dahulu.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    const since = startOfPeriod(period).toISOString();
    const collected: SaleRow[] = [];

    try {
      for (let from = 0; from < MAX_ROWS; from += PAGE_SIZE) {
        const { data, error: queryError } = await supabase
          .from("transactions")
          .select(
            "id, created_at, receipt_no, cashier, table_name, payment_method, total, items"
          )
          .eq("tenant_id", tenantId)
          .gte("created_at", since)
          .order("created_at", { ascending: false })
          .range(from, from + PAGE_SIZE - 1);

        if (queryError) throw queryError;

        collected.push(...((data || []) as SaleRow[]));
        if (!data || data.length < PAGE_SIZE) break;
      }

      setRows(collected);
      setTruncated(collected.length >= MAX_ROWS);
      setUpdatedAt(new Date());
    } catch (err: any) {
      console.error("Gagal memuat penjualan:", err);
      setError("Gagal memuat data penjualan: " + (err?.message || "kesalahan tidak dikenal"));
    } finally {
      setLoading(false);
    }
  }, [tenantId, period]);

  useEffect(() => {
    void fetchSales();
    const timer = window.setInterval(() => void fetchSales(), 60000);
    return () => window.clearInterval(timer);
  }, [fetchSales]);

  const stats = useMemo(() => {
    const total = rows.reduce((sum, r) => sum + (Number(r.total) || 0), 0);
    const count = rows.length;

    const byPayment: Record<string, { count: number; total: number }> = {};
    const byDay: Record<string, number> = {};
    const byItem: Record<string, { qty: number; revenue: number }> = {};

    rows.forEach((r) => {
      const amount = Number(r.total) || 0;

      const method = (r.payment_method || "CASH").toUpperCase();
      byPayment[method] = byPayment[method] || { count: 0, total: 0 };
      byPayment[method].count += 1;
      byPayment[method].total += amount;

      const d = new Date(r.created_at);
      const key = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
      byDay[key] = (byDay[key] || 0) + amount;

      parseItems(r.items).forEach((it) => {
        byItem[it.name] = byItem[it.name] || { qty: 0, revenue: 0 };
        byItem[it.name].qty += it.qty;
        byItem[it.name].revenue += it.qty * it.price;
      });
    });

    return {
      total,
      count,
      average: count > 0 ? total / count : 0,
      payments: Object.entries(byPayment).sort((a, b) => b[1].total - a[1].total),
      daily: Object.keys(byDay)
        .sort()
        .map((key) => ({
          date: `${key.slice(8, 10)}/${key.slice(5, 7)}`,
          total: byDay[key],
        })),
      topItems: Object.entries(byItem)
        .sort((a, b) => b[1].qty - a[1].qty)
        .slice(0, 10),
    };
  }, [rows]);

  const handleLogout = () => {
    if (!window.confirm("Keluar dari dashboard pemantauan?")) return;
    localStorage.removeItem("role");
    localStorage.removeItem("username");
    window.location.href = "/login";
  };

  return (
    <div className="min-h-screen bg-[#020617] text-white font-sans p-4 sm:p-6 lg:p-8 space-y-6">
      {/* HEADER */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black italic tracking-tighter uppercase">
            DISBA <span className="text-blue-500">POS</span>
          </h1>
          <p className="text-[10px] text-gray-500 font-bold tracking-widest uppercase mt-1">
            {tenantName} {username && `| ${username}`}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="flex items-center gap-2 px-3 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] font-black tracking-widest">
            <Eye size={14} /> MODE LIHAT SAJA
          </span>
          <button
            type="button"
            onClick={() => void fetchSales()}
            className="p-2.5 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-all"
            title="Muat ulang"
          >
            <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center gap-2 px-3 py-2 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-[10px] font-black hover:bg-red-500 hover:text-white transition-all"
          >
            <LogOut size={14} /> KELUAR
          </button>
        </div>
      </div>

      {/* PERIODE */}
      <div className="flex flex-wrap gap-2">
        {PERIODS.map((p) => (
          <button
            key={p.key}
            type="button"
            onClick={() => setPeriod(p.key)}
            className={`px-4 py-2 rounded-xl text-[10px] font-black tracking-widest transition-all ${
              period === p.key
                ? "bg-blue-600 text-white"
                : "bg-white/5 text-gray-400 hover:bg-white/10"
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs">
          {error}
        </div>
      )}

      {truncated && (
        <div className="p-4 rounded-2xl bg-yellow-500/10 border border-yellow-500/20 text-yellow-400 text-xs">
          Data sangat banyak. Hanya {MAX_ROWS.toLocaleString("id-ID")} transaksi terbaru yang dihitung. Pilih periode yang lebih pendek.
        </div>
      )}

      {/* KARTU RINGKASAN */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { label: "Total Penjualan", value: rupiah(stats.total), color: "text-blue-400" },
          { label: "Jumlah Transaksi", value: stats.count.toLocaleString("id-ID"), color: "text-white" },
          { label: "Rata-rata per Transaksi", value: rupiah(stats.average), color: "text-cyan-400" },
        ].map((card) => (
          <div
            key={card.label}
            className="bg-white/[0.03] border border-white/10 p-6 rounded-3xl"
          >
            <p className="text-[9px] font-black text-gray-500 uppercase tracking-[0.3em] mb-3">
              {card.label}
            </p>
            <p className={`text-3xl font-black italic tracking-tighter ${card.color}`}>
              {loading && rows.length === 0 ? "..." : card.value}
            </p>
          </div>
        ))}
      </div>

      {/* GRAFIK HARIAN */}
      <div className="bg-white/[0.03] border border-white/10 p-6 rounded-3xl">
        <p className="text-[10px] font-black text-blue-500 uppercase tracking-[0.4em] mb-4">
          Penjualan Harian
        </p>
        <div className="h-[260px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={stats.daily}>
              <defs>
                <linearGradient id="viewerTotal" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff08" vertical={false} />
              <XAxis dataKey="date" stroke="#4b5563" fontSize={10} tickLine={false} axisLine={false} />
              <YAxis
                stroke="#4b5563"
                fontSize={10}
                tickLine={false}
                axisLine={false}
                tickFormatter={(v) => `Rp${Math.round(Number(v) / 1000)}k`}
              />
              <Tooltip
                contentStyle={{ backgroundColor: "#020617", border: "1px solid #1e293b", borderRadius: "12px" }}
                formatter={(value) => [rupiah(Number(value)), "Penjualan"]}
              />
              <Area type="monotone" dataKey="total" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#viewerTotal)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* METODE PEMBAYARAN */}
        <div className="bg-white/[0.03] border border-white/10 p-6 rounded-3xl">
          <p className="text-[10px] font-black text-blue-500 uppercase tracking-[0.4em] mb-4">
            Metode Pembayaran
          </p>
          {stats.payments.length === 0 ? (
            <p className="text-xs text-gray-600 italic">Belum ada transaksi.</p>
          ) : (
            <div className="space-y-3">
              {stats.payments.map(([method, info]) => (
                <div key={method} className="flex justify-between items-center border-b border-white/5 pb-3">
                  <div>
                    <p className="text-xs font-black">{method}</p>
                    <p className="text-[10px] text-gray-500">{info.count} transaksi</p>
                  </div>
                  <p className="text-sm font-black text-emerald-400">{rupiah(info.total)}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* PRODUK TERLARIS */}
        <div className="bg-white/[0.03] border border-white/10 p-6 rounded-3xl">
          <p className="text-[10px] font-black text-blue-500 uppercase tracking-[0.4em] mb-4">
            Produk Terlaris
          </p>
          {stats.topItems.length === 0 ? (
            <p className="text-xs text-gray-600 italic">Belum ada data produk.</p>
          ) : (
            <div className="space-y-3">
              {stats.topItems.map(([name, info], index) => (
                <div key={name} className="flex justify-between items-center border-b border-white/5 pb-3">
                  <p className="text-xs font-black truncate pr-4">
                    <span className="text-gray-600 mr-2">{index + 1}.</span>
                    {name}
                  </p>
                  <div className="text-right shrink-0">
                    <p className="text-xs font-black">{info.qty} terjual</p>
                    <p className="text-[10px] text-gray-500">{rupiah(info.revenue)}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* TRANSAKSI TERBARU */}
      <div className="bg-white/[0.03] border border-white/10 rounded-3xl overflow-hidden">
        <p className="text-[10px] font-black text-blue-500 uppercase tracking-[0.4em] p-6 pb-3">
          Transaksi Terbaru
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="text-[9px] uppercase text-gray-500">
              <tr>
                <th className="px-6 py-3">Waktu</th>
                <th className="px-6 py-3">Struk</th>
                <th className="px-6 py-3">Meja</th>
                <th className="px-6 py-3">Kasir</th>
                <th className="px-6 py-3">Bayar</th>
                <th className="px-6 py-3 text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {rows.slice(0, 30).map((r) => (
                <tr key={r.id} className="hover:bg-white/[0.02]">
                  <td className="px-6 py-3 font-mono text-gray-400 whitespace-nowrap">
                    {new Date(r.created_at).toLocaleString("id-ID")}
                  </td>
                  <td className="px-6 py-3 font-mono">{r.receipt_no || "-"}</td>
                  <td className="px-6 py-3">{r.table_name || "-"}</td>
                  <td className="px-6 py-3">{r.cashier || "-"}</td>
                  <td className="px-6 py-3">{(r.payment_method || "CASH").toUpperCase()}</td>
                  <td className="px-6 py-3 text-right font-black text-emerald-400 whitespace-nowrap">
                    {rupiah(Number(r.total) || 0)}
                  </td>
                </tr>
              ))}
              {rows.length === 0 && !loading && (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-gray-600 italic">
                    Belum ada transaksi pada periode ini.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <p className="text-[10px] text-gray-600 text-center">
        {updatedAt
          ? `Diperbarui ${updatedAt.toLocaleTimeString("id-ID")} (otomatis tiap 1 menit)`
          : "Memuat data..."}
      </p>
    </div>
  );
}
