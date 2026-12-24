import React, { useEffect, useRef, useState } from "react";
import { useTenant } from "../../hooks/useTenant";
import { supabase } from "../../lib/supabase";
import { 
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area
} from 'recharts';

interface Transaction {
  id: string;
  created_at: string;
  total: number;
  tenant_id: string;
}

interface Menu {
  category: string;
  tenant_id: string;
}

// Awal bulan menurut jam perangkat (WIB di komputer kasir/admin)
const startOfMonth = (date: Date, offset = 0) =>
  new Date(date.getFullYear(), date.getMonth() + offset, 1);

export default function AdminHome() {
  const [activeSubTab, setActiveSubTab] = useState("OVERVIEW");
  // Stats can be more specific, but for simplicity, keeping it as is for now
  const [stats, setStats] = useState({ totalSales: 0, totalOrders: 0, avgSales: 0 });
  const [trendData, setTrendData] = useState<any[]>([]);
  const [topCategories, setTopCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const COLORS = ['#3b82f6', '#06b6d4', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

  const { tenantId } = useTenant();

  const [month, setMonth] = useState(() => startOfMonth(new Date()));
  const [errorMsg, setErrorMsg] = useState("");
  const requestId = useRef(0); // abaikan hasil lama saat bulan diganti cepat

  const monthLabel = month.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
  const isCurrentMonth = month.getTime() >= startOfMonth(new Date()).getTime();

  useEffect(() => {
    if (tenantId) fetchAllDashboardData();
  }, [tenantId, month]);

  const fetchAllDashboardData = async () => {
    const currentRequest = ++requestId.current;
    setLoading(true);
    setErrorMsg("");
    setStats({ totalSales: 0, totalOrders: 0, avgSales: 0 });
    setTrendData([]);
    try {
      // 1. Data Transaksi bulan terpilih (🔥 DIKUNCI PER OUTLET)
      const PAGE_SIZE = 1000; // batas baris per query Supabase
      const transactions: Transaction[] = [];
      for (let from = 0; ; from += PAGE_SIZE) {
        const { data, error } = await supabase
          .from("transactions")
          .select("id, created_at, total, tenant_id")
          .eq("tenant_id", tenantId) // <--- KUNCI KEAMANAN
          .gte("created_at", month.toISOString())
          .lt("created_at", startOfMonth(month, 1).toISOString())
          .order("created_at", { ascending: true })
          .order("id", { ascending: true })
          .range(from, from + PAGE_SIZE - 1);

        if (error) throw error;
        transactions.push(...((data ?? []) as Transaction[]));
        if (!data || data.length < PAGE_SIZE) break;
      }
      if (currentRequest !== requestId.current) return;

      const validTransactions = transactions.filter(t => t.total !== null); // Filter out null totals
      const total = validTransactions.reduce((acc, curr) => acc + (Number(curr.total) || 0), 0);
      setStats({
        totalSales: total,
        totalOrders: validTransactions.length,
        avgSales: validTransactions.length > 0 ? total / validTransactions.length : 0
      });

      const dailyData = validTransactions.reduce((acc: Record<string, number>, curr) => {
        const date = new Date(curr.created_at).toLocaleDateString('id-ID', { day: '2-digit', month: '2-digit' });
        acc[date] = (acc[date] || 0) + (Number(curr.total) || 0);
        return acc;
      }, {});

      setTrendData(Object.keys(dailyData).map(date => ({ date, total: dailyData[date] })));

      // 2. Data Kategori (🔥 DIKUNCI PER OUTLET)
      const { data: menuData } = await supabase
        .from("menus")
        .select("category")
        .eq("tenant_id", tenantId); // <--- KUNCI KEAMANAN

      if (menuData && menuData.length > 0) {
        const counts = menuData.reduce((acc: Record<string, number>, curr: Menu) => {
          acc[curr.category] = (acc[curr.category] || 0) + 1;
          return acc;
        }, {});
        
        const formattedCats: { name: string; count: number }[] = Object.keys(counts)
          .map(cat => ({ name: cat, count: counts[cat] }))
          .sort((a, b) => b.count - a.count);
          
        setTopCategories(formattedCats);
      }
    } catch (err) {
      console.error("Dashboard Sync Error:", err);
      if (currentRequest === requestId.current) {
        setErrorMsg("Data gagal dimuat. Periksa koneksi lalu muat ulang halaman.");
      }
    } finally {
      if (currentRequest === requestId.current) setLoading(false);
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-8 animate-in fade-in duration-500 bg-[#020617] min-h-screen text-white">
      
      {/* TABS */}
      <div className="flex gap-10 border-b border-white/5 pb-6">
        {["OVERVIEW", "TRENDS", "TOP CATEGORIES"].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveSubTab(tab)}
            className={`text-[10px] font-black tracking-[0.3em] uppercase transition-all ${
              activeSubTab === tab 
                ? "text-blue-500 border-b-2 border-blue-500 pb-6 -mb-6.5" 
                : "text-gray-600 hover:text-gray-400"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* PILIH BULAN */}
      <div className="flex flex-wrap items-center gap-4">
        <div className="flex items-center bg-white/5 border border-white/10 rounded-xl overflow-hidden">
          <button type="button" aria-label="Bulan sebelumnya" onClick={() => setMonth(startOfMonth(month, -1))}
            className="px-4 py-3 hover:bg-white/10 border-r border-white/10">‹</button>
          <span className="min-w-[11rem] text-center text-[10px] font-black uppercase tracking-widest">{monthLabel}</span>
          <button type="button" aria-label="Bulan berikutnya" onClick={() => setMonth(startOfMonth(month, 1))}
            disabled={isCurrentMonth}
            className="px-4 py-3 hover:bg-white/10 border-l border-white/10 disabled:opacity-20 disabled:cursor-not-allowed">›</button>
        </div>
        {loading && <span className="text-[10px] text-gray-500">Memuat data...</span>}
        {errorMsg && <span role="alert" className="text-[10px] text-red-400">{errorMsg}</span>}
      </div>

      {/* STATS CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {[
          { label: `Revenue ${monthLabel}`, val: `IDR ${stats.totalSales.toLocaleString()}`, color: "text-blue-500", glow: "shadow-blue-500/10" },
          { label: "Completed Orders", val: stats.totalOrders, color: "text-white", glow: "shadow-white/5" },
          { label: "Avg Per Ticket", val: `IDR ${stats.avgSales.toLocaleString()}`, color: "text-cyan-400", glow: "shadow-cyan-400/10" }
        ].map((item, i) => (
          <div key={i} className={`bg-white/[0.03] border border-white/10 p-10 rounded-[3rem] hover:bg-white/[0.05] transition-all shadow-2xl ${item.glow} group overflow-hidden relative`}>
            <div className="absolute -right-4 -top-4 w-24 h-24 bg-blue-600/10 rounded-full blur-3xl group-hover:bg-blue-600/20 transition-all"></div>
            <p className="text-[9px] font-black text-gray-500 uppercase tracking-[0.3em] mb-4">{item.label}</p>
            <h3 className={`text-4xl font-black italic tracking-tighter ${item.color} leading-none`}>{item.val}</h3>
          </div>
        ))}
      </div>

      {/* DYNAMIC CONTENT */}
      <div className="bg-black/40 border border-white/5 p-4 sm:p-6 lg:p-8 rounded-[3rem] shadow-inner">
        {activeSubTab === "OVERVIEW" && (
          <div className="space-y-10 animate-in fade-in duration-500">
            <div className="flex justify-between items-center">
              <h4 className="text-[10px] font-black text-blue-500 uppercase tracking-[0.5em]">Ringkasan {monthLabel}</h4>
              <span className="text-[8px] text-gray-600 uppercase font-black italic tracking-widest animate-pulse">Live_Sync_Active</span>
            </div>
            
            <div className="space-y-6">
              {[
                { label: "Total Transactions", val: stats.totalOrders },
                { label: "Gross Revenue", val: `IDR ${stats.totalSales.toLocaleString()}`, highlight: true },
                { label: "Average Basket", val: `IDR ${stats.avgSales.toLocaleString()}` }
              ].map((item, i) => (
                <div key={i} className="flex justify-between border-b border-white/5 pb-4 group hover:border-blue-500/30 transition-all">
                  <span className="text-[10px] text-gray-400 uppercase font-black tracking-widest">{item.label}</span>
                  <span className={`text-sm font-black italic ${item.highlight ? 'text-blue-400' : 'text-white'}`}>{item.val}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeSubTab === "TRENDS" && (
          <div className="h-[350px] w-full animate-in slide-in-from-bottom-4 duration-700">
             <ResponsiveContainer width="100%" height="100%">
               <AreaChart data={trendData}>
                 <defs>
                   <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                     <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                     <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                   </linearGradient>
                 </defs>
                 <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
                 <XAxis dataKey="date" stroke="#4b5563" fontSize={10} tickLine={false} axisLine={false} />
                 <YAxis stroke="#4b5563" fontSize={10} tickLine={false} axisLine={false} tickFormatter={(val) => `Rp${val/1000}k`} />
                 <Tooltip 
                   contentStyle={{ backgroundColor: '#020617', border: '1px solid #1e293b', borderRadius: '15px' }}
                   itemStyle={{ color: '#3b82f6', fontWeight: '900' }}
                 />
                 <Area type="monotone" dataKey="total" stroke="#3b82f6" strokeWidth={4} fillOpacity={1} fill="url(#colorTotal)" />
               </AreaChart>
             </ResponsiveContainer>
          </div>
        )}

        {activeSubTab === "TOP CATEGORIES" && (
          <div className="space-y-8">
            {topCategories.map((cat, index) => (
              <div key={index} className="space-y-3">
                <div className="flex justify-between text-[9px] font-black uppercase tracking-widest">
                  <span className="text-white">{cat.name}</span>
                  <span className="text-blue-500">{cat.count} Units</span>
                </div>
                <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden">
                  <div 
                    className="h-full rounded-full transition-all duration-1000 shadow-[0_0_10px_rgba(59,130,246,0.5)]" 
                    style={{ 
                      width: `${(cat.count / (topCategories[0]?.count || 1)) * 100}%`,
                      backgroundColor: COLORS[index % COLORS.length]
                    }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}