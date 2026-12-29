import { safeJSONParse } from "../../lib/utils";
import React, { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";
import { Calendar, ChevronLeft, ChevronRight, Loader2, ShoppingBag, RefreshCcw, Download } from "lucide-react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable"; // Ensure this is imported

interface Shift {
  id: number;
  start_time: string;
  end_time: string | null;
  cashier_name: string;
  tenant_id: string;
  // Add other shift properties as needed
}

interface Transaction {
  id: string;
  total: number;
  payment_method: string;
  items: string | { name: string; qty?: number; quantity?: number; price: number }[];
  created_at: string;
  tenant_id: string;
}

export default function ShiftReports() {
  const [selectedDate, setSelectedDate] = useState(new Date().toLocaleDateString('en-CA'));
  const [shifts, setShifts] = useState<Shift[]>([]);
  const [selectedShift, setSelectedShift] = useState<Shift | null>(null);
  const [itemSales, setItemSales] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [paymentSummary, setPaymentSummary] = useState({ cash: 0, transfer: 0, total: 0, count: 0 });

  // 🔥 KUNCI MASTER MULTI-OUTLET
  const tenantId = typeof window !== "undefined" ? localStorage.getItem("tenant_id") : null;

  useEffect(() => {
    if (tenantId) fetchShiftsByDate();
  }, [selectedDate, tenantId]);

  useEffect(() => {
    if (selectedShift) {
      fetchDataForShift(selectedShift.id);
    }
  }, [selectedShift]);

  const fetchShiftsByDate = async () => {
    setLoading(true);
    // Batas hari menurut jam lokal, berdasarkan waktu shift DIBUKA
    const dayStart = new Date(`${selectedDate}T00:00:00`);
    const dayEnd = new Date(dayStart);
    dayEnd.setDate(dayEnd.getDate() + 1);
    const { data, error } = await supabase
      .from("shifts")
      .select("*")
      .eq("tenant_id", tenantId) // 🔥 FILTER OUTLET
      .gte("start_time", dayStart.toISOString())
      .lt("start_time", dayEnd.toISOString())
      .order("start_time", { ascending: false });
    
    if (error) console.error("Error fetching shifts:", error.message);

    if (data && data.length > 0) {
      setShifts(data);
      setSelectedShift(data[0]);
    } else {
      setShifts([]);
      setSelectedShift(null);
    }
    setLoading(false);
  };

  const fetchDataForShift = async (shiftId: number) => {
    setLoading(true);
    try {
      const [trxRes, prodRes] = await Promise.all([
        supabase.from("transactions").select("*").eq("shift_id", shiftId).eq("tenant_id", tenantId), // 🔥 FILTER
        supabase.from("menus").select("id, name, price").eq("tenant_id", tenantId) // 🔥 FILTER (prodRes is not used directly here, but kept for consistency)
      ]);

      if (trxRes.error) throw trxRes.error;

      const summary = (trxRes.data as Transaction[]).reduce((acc, curr) => {
        const total = Number(curr.total) || 0;
        if (curr.payment_method?.toUpperCase() === "CASH") acc.cash += total; // payment_method can be null
        else acc.transfer += total;
        acc.total += total;
        acc.count += 1;
        return acc;
      }, { cash: 0, transfer: 0, total: 0, count: 0 });
      setPaymentSummary(summary);

      const itemMap: Record<string, { name: string; qty: number; total: number }> = {};
      trxRes.data.forEach((trx: any) => {
        let items = typeof trx.items === 'string' ? safeJSONParse(trx.items, []) : trx.items;
        if (Array.isArray(items)) {
          items.forEach((it: any) => {
            const name = (it.name || "Unknown Item").toUpperCase(); // Gunakan nama item langsung
            const qty = Number(it.qty || it.quantity || 0);
            if (qty > 0) {
              if (!itemMap[name]) itemMap[name] = { name: name, qty: 0, total: 0 };
              itemMap[name].qty += qty;
              itemMap[name].total += (qty * Number(it.price || 0)); // Pastikan selalu qty * unit_price
            }
          });
        }
      });
      setItemSales(Object.values(itemMap).sort((a: any, b: any) => b.qty - a.qty));
    } catch (err) { console.error(err); } finally { setLoading(false); }
  };

  const exportPDF = () => {
    if (!selectedShift) return;
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();

    // Brand Header
    doc.setFillColor(2, 6, 23); // Dark slate
    doc.rect(0, 0, pageWidth, 25, 'F');
    doc.setTextColor(6, 182, 212); // Cyan 500
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text('DISBA POS SHIFT AUDIT', 14, 13);
    
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.text(`Tenant: ${tenantId || "STORE"}`, 14, 19);

    doc.setTextColor(0, 0, 0);
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text(`Shift #${selectedShift.id} - ${selectedShift.cashier_name || 'Cashier'}`, 14, 37);

    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(100, 100, 100);
    const opened = new Date(selectedShift.start_time).toLocaleString('id-ID');
    const closed = selectedShift.end_time ? new Date(selectedShift.end_time).toLocaleString('id-ID') : 'Masih berjalan';
    doc.text(`Dibuka: ${opened}  |  Ditutup: ${closed}`, 14, 44);

    // Summary Section
    autoTable(doc, {
      startY: 50,
      head: [["Payment Summary", "Value (IDR)"]],
      body: [
        ["Total Cash", `Rp ${paymentSummary.cash.toLocaleString()}`],
        ["Total Non-Tunai (QRIS)", `Rp ${paymentSummary.transfer.toLocaleString()}`],
        ["TOTAL EXPECTED", `Rp ${paymentSummary.total.toLocaleString()}`]
      ],
      theme: 'grid',
      headStyles: { fillColor: [2, 6, 23], textColor: [6, 182, 212], fontStyle: 'bold' },
      styles: { cellPadding: 5, fontSize: 10 },
      columnStyles: { 1: { halign: 'right', fontStyle: 'bold' } }
    });

    const finalY = (doc as any).lastAutoTable.finalY || 50;

    doc.setFontSize(12);
    doc.setTextColor(0, 0, 0);
    doc.setFont('helvetica', 'bold');
    doc.text('Item Sales Breakdown', 14, finalY + 15);

    autoTable(doc, {
      startY: finalY + 20,
      head: [['Product Name', 'QTY', 'Total Revenue']],
      body: itemSales.map((i) => [i.name.toUpperCase(), `${i.qty} Pcs`, `Rp ${i.total.toLocaleString()}`]),
      theme: 'striped',
      headStyles: { fillColor: [51, 65, 85], textColor: [255, 255, 255], fontStyle: 'bold' },
      bodyStyles: { textColor: [50, 50, 50] },
      alternateRowStyles: { fillColor: [241, 245, 249] },
      styles: { cellPadding: 4, fontSize: 9 },
      columnStyles: { 1: { halign: 'center' }, 2: { halign: 'right', fontStyle: 'bold', textColor: [2, 6, 23] } }
    });

    // Footer
    const pageCount = (doc as any).internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.setTextColor(150);
        doc.text(`Generated: ${new Date().toLocaleString('id-ID')} | Page ${i} of ${pageCount}`, pageWidth / 2, doc.internal.pageSize.getHeight() - 10, { align: "center" });
    }

    doc.save(`Audit_${tenantId}_${selectedShift.id}.pdf`);
  };

  return (
    <div className="p-4 md:p-8 bg-[#0a1128] min-h-screen font-sans italic text-white text-[13px]">
      <header className="mb-6 flex justify-between items-center not-italic">
        <h1 className="text-xl font-black uppercase italic tracking-tighter">Shift_Report</h1>
        <div className="flex gap-2">
          <button onClick={exportPDF} className="flex items-center gap-2 px-3 py-2 bg-blue-600 hover:bg-blue-700 rounded-xl transition-all text-[10px] font-black uppercase italic">
            <Download size={14} /> PDF
          </button>
          <button onClick={() => fetchDataForShift(selectedShift?.id)} className="p-2 bg-white/10 rounded-xl hover:bg-white/20">
            <RefreshCcw size={14} className="text-blue-400" />
          </button>
        </div>
      </header>

      {/* COMPACT TOOLBAR */}
      <div className="flex flex-wrap gap-3 mb-6 not-italic">
        <div className="flex bg-white/5 border border-white/10 rounded-xl overflow-hidden">
          <button onClick={() => {
            const d = new Date(selectedDate); d.setDate(d.getDate() - 1); setSelectedDate(d.toISOString().split('T')[0]);
          }} className="p-2 hover:bg-white/10 border-r border-white/10"><ChevronLeft size={16} /></button>
          <div className="px-4 flex items-center font-black text-[10px] uppercase italic tracking-widest">{selectedDate}</div>
          <button onClick={() => {
            const d = new Date(selectedDate); d.setDate(d.getDate() + 1); setSelectedDate(d.toISOString().split('T')[0]);
          }} className="p-2 hover:bg-white/10 border-l border-white/10"><ChevronRight size={16} /></button>
        </div>

        <select 
          className="p-2 bg-[#0f172a] border border-white/10 rounded-xl font-black text-[10px] uppercase italic outline-none text-white"
          value={selectedShift?.id || ""}
          onChange={(e) => setSelectedShift(shifts.find(s => s.id === Number(e.target.value)))}
        >
          {shifts.map(s => <option key={s.id} value={s.id} className="bg-[#0a1128]">#{s.id} - {s.cashier_name}</option>)}
          {shifts.length === 0 && <option value="" disabled>NO SHIFT DATA</option>}
        </select>
      </div>

      {loading ? (
        <div className="py-20 flex justify-center"><Loader2 className="animate-spin text-blue-500" size={30} /></div>
      ) : selectedShift ? (
        <div className="max-w-4xl space-y-4">
          {/* COMPACT STATS */}
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-white/10 border border-white/15 rounded-2xl p-4">
                 <p className="text-[8px] font-bold text-gray-400 uppercase mb-1 italic tracking-widest">Total</p>
                 <h2 className="text-xl font-black italic tabular-nums">Rp{paymentSummary.total.toLocaleString()}</h2>
            </div>
            <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
               <p className="text-[8px] text-blue-400 font-black uppercase mb-1 italic">Cash</p>
               <h2 className="text-xl font-black italic tabular-nums">Rp{paymentSummary.cash.toLocaleString()}</h2>
            </div>
            <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
               <p className="text-[8px] text-purple-400 font-black uppercase mb-1 italic">QRIS</p>
               <h2 className="text-xl font-black italic tabular-nums">Rp{paymentSummary.transfer.toLocaleString()}</h2>
            </div>
          </div>

          {/* COMPACT ITEM ANALYSIS */}
          <div className="bg-white/5 border border-white/10 rounded-[1.5rem] overflow-hidden">
            <div className="p-4 border-b border-white/10 flex items-center justify-between bg-white/5">
               <div className="flex items-center gap-2">
                 <ShoppingBag size={16} className="text-blue-400"/>
                 <h3 className="text-xs font-black uppercase italic tracking-widest">Menu_Sales</h3>
               </div>
               <span className="text-[9px] font-black text-white/30 italic uppercase">{itemSales.length} Items</span>
            </div>
            
            <div className="p-2">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4">
                {itemSales.map((item, idx) => (
                  <div key={idx} className="flex justify-between items-center py-2 border-b border-white/5 last:border-0 px-3 hover:bg-white/5 rounded-lg transition-all">
                    <div className="flex items-center gap-3">
                       <span className="text-[9px] font-black text-white/20 italic">#{idx+1}</span>
                       <div>
                          <p className="text-[11px] font-black uppercase text-white leading-none">{item.name}</p>
                          <p className="text-[8px] font-bold text-blue-400 uppercase italic mt-1">{item.qty} Pcs</p>
                       </div>
                    </div>
                    <p className="text-[11px] font-black text-white italic tabular-nums">Rp{item.total.toLocaleString()}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}