import React, { useState } from "react";
import {
  LogIn,
  ArrowRight,
  CheckCircle2,
  ShoppingCart,
  Package,
  ChartNoAxesCombined,
  Users,
  Coffee,
  Shirt,
  Store,
  Sparkles,
  ShieldCheck,
  Menu,
  X,
  MonitorSmartphone,
  MailOpen,
  Music,
  Timer,
  MapPin,
  MessageCircle,
  Gift,
  Link2,
  ChevronRight,
} from "lucide-react";

import logoDisba from "./assets/logo-disba.png";

interface LandingPageProps {
  onEnterSystem?: () => void;
}

const WHATSAPP_NUMBER = "6282164187865";

const waLink = (message: string) =>
  `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;

// Tautan WhatsApp untuk POS (sama seperti sebelumnya)
const whatsappUrl = waLink(
  "Halo Admin DISBA POS, saya tertarik mendaftar dan ingin mengetahui paket berlangganan yang tersedia."
);

// Tautan WhatsApp untuk pemesanan undangan digital
const invitationWhatsappUrl = waLink(
  "Halo Admin DISBA, saya tertarik memesan undangan pernikahan digital."
);

// Alamat katalog undangan. Di localhost: http://localhost:4000/ , saat online nanti: https://undangan.disbapos.com
const INVITATION_URL = "http://localhost:4000/";

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#060714]";

const btnBase = `inline-flex items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-sm font-extrabold transition disabled:opacity-50 ${focusRing}`;
const btnPrimary = `${btnBase} bg-gradient-to-r from-violet-600 to-fuchsia-600 shadow-lg shadow-violet-600/25 hover:brightness-110`;
const btnGhost = `${btnBase} border border-white/15 bg-white/[0.04] text-slate-100 hover:bg-white/[0.09]`;
const btnGold = `${btnBase} border border-amber-400/40 bg-amber-400/10 text-amber-200 hover:bg-amber-400/20`;
const btnGoldSolid = `${btnBase} bg-amber-400 text-[#1a1200] shadow-lg shadow-amber-900/30 hover:bg-amber-300`;

const features = [
  {
    icon: ShoppingCart,
    title: "Transaksi Penjualan",
    description:
      "Bantu proses transaksi lebih praktis dan terorganisasi untuk aktivitas usaha sehari-hari.",
  },
  {
    icon: Package,
    title: "Manajemen Inventori",
    description:
      "Kelola data produk dan pantau stok barang agar pengelolaan persediaan lebih teratur.",
  },
  {
    icon: ChartNoAxesCombined,
    title: "Laporan Bisnis",
    description:
      "Pantau informasi penjualan dan gunakan data untuk membantu mengambil keputusan.",
  },
  {
    icon: Users,
    title: "Manajemen Pengguna",
    description:
      "Kelola akun tim dan atur peran pengguna sesuai kebutuhan operasional bisnis.",
  },
];

const businessTypes = [
  { icon: Store, name: "Toko Retail" },
  { icon: Coffee, name: "Kafe & Restoran" },
  { icon: Shirt, name: "Laundry" },
  { icon: Sparkles, name: "Salon & Jasa" },
];

const invitationFeatures = [
  { icon: Link2, label: "Nama tamu otomatis" },
  { icon: Music, label: "Musik latar" },
  { icon: Timer, label: "Hitung mundur" },
  { icon: MapPin, label: "Peta lokasi acara" },
  { icon: MessageCircle, label: "RSVP via WhatsApp" },
  { icon: Gift, label: "Amplop digital" },
];

const navLinks = [
  ["Beranda", "#beranda"],
  ["Layanan", "#layanan"],
  ["Undangan", "#undangan"],
  ["Fitur POS", "#fitur"],
  ["Untuk Bisnis", "#bisnis"],
];

/* Contoh tampilan sampul undangan digital (ilustrasi) */
function InvitationPhone({ className = "" }: { className?: string }) {
  return (
    <div
      className={`relative aspect-[9/18.5] w-[230px] rounded-[2.2rem] border border-white/15 bg-[#050807] p-2 shadow-2xl shadow-black/60 ${className}`}
      aria-hidden="true"
    >
      <div className="flex h-full flex-col items-center justify-center overflow-hidden rounded-[1.8rem] bg-gradient-to-b from-[#1a342e] to-[#10231f] px-4 text-center">
        <p className="text-[9px] text-slate-300">Undangan pernikahan</p>
        <div className="relative mt-3 w-full rounded-t-[96px] rounded-b-md border border-amber-300/60 px-3 pb-6 pt-12">
          <div className="pointer-events-none absolute inset-1 rounded-t-[92px] rounded-b-sm border border-amber-300/25" />
          <p className="font-serif text-[34px] italic leading-none text-amber-100">
            Andika
          </p>
          <p className="my-1 font-serif text-lg italic text-amber-300">&amp;</p>
          <p className="font-serif text-[34px] italic leading-none text-amber-100">
            Maya
          </p>
          <p className="mt-5 text-[9px] text-slate-300">Kepada Yth.</p>
          <p className="font-serif text-sm text-white">Nama Tamu</p>
          <span className="mt-3 inline-block rounded-full bg-amber-300 px-4 py-1.5 text-[9px] font-bold text-[#1a1200]">
            Buka undangan
          </span>
        </div>
      </div>
    </div>
  );
}

export default function LandingPage({ onEnterSystem }: LandingPageProps) {
  const [loading, setLoading] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  /* Logika masuk sistem POS (tidak diubah) */
  const handleEnter = () => {
    setLoading(true);

    if (onEnterSystem) {
      onEnterSystem();
    } else {
      window.location.href = "/outlet-login";
    }
  };

  const closeMobileMenu = () => setMobileMenuOpen(false);

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-[#060714] font-sans text-white selection:bg-violet-500/40 selection:text-white">
      {/* BACKGROUND */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -left-48 top-0 h-[460px] w-[460px] rounded-full bg-violet-600/20 blur-[150px]" />
        <div className="absolute -right-48 top-[30%] h-[460px] w-[460px] rounded-full bg-fuchsia-600/[0.12] blur-[150px]" />
        <div className="absolute bottom-0 left-1/3 h-[320px] w-[320px] rounded-full bg-indigo-500/10 blur-[130px]" />
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(167,139,250,0.9) 1px, transparent 1px), linear-gradient(90deg, rgba(167,139,250,0.9) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />
      </div>

      {/* NAVBAR */}
      <header className="sticky top-0 z-30 border-b border-white/[0.07] bg-[#060714]/80 backdrop-blur-2xl">
        <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-12">
          <a
            href="#beranda"
            className="flex items-center gap-3"
            aria-label="DISBA Beranda"
          >
            <div className="h-11 w-11 overflow-hidden rounded-xl border border-white/10 bg-white/[0.04] p-1.5 shadow-lg shadow-violet-950/40">
              <img
                src={logoDisba}
                alt="Logo DISBA"
                className="h-full w-full object-contain"
              />
            </div>

            <div>
              <div className="text-xl font-black tracking-tight">
                DISBA<span className="text-violet-400">.</span>POS
              </div>
              <div className="text-[9px] font-bold uppercase tracking-[0.24em] text-slate-500">
                POS &amp; Undangan Digital
              </div>
            </div>
          </a>

          <nav className="hidden items-center gap-7 lg:flex">
            {navLinks.map(([label, href]) => (
              <a
                key={href}
                href={href}
                className="text-sm text-slate-300 transition hover:text-white"
              >
                {label}
              </a>
            ))}
          </nav>

          <div className="hidden items-center gap-2 sm:flex">
            <a
              href={INVITATION_URL}
              className="hidden items-center gap-2 rounded-xl border border-amber-400/30 bg-amber-400/[0.08] px-4 py-2.5 text-sm font-bold text-amber-200 transition hover:bg-amber-400/15 xl:flex"
            >
              <MailOpen size={16} />
              Undangan Digital
            </a>

            <button
              onClick={handleEnter}
              disabled={loading}
              className="flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold text-slate-300 transition hover:bg-white/5 hover:text-white disabled:opacity-50"
            >
              <LogIn size={16} />
              Masuk
            </button>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-5 py-2.5 text-sm font-bold shadow-lg shadow-violet-600/25 transition hover:brightness-110"
            >
              Daftar Sekarang
              <ArrowRight size={16} />
            </a>
          </div>

          <button
            type="button"
            aria-label={mobileMenuOpen ? "Tutup menu" : "Buka menu"}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="rounded-xl border border-white/10 p-2.5 text-slate-300 sm:hidden"
          >
            {mobileMenuOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>

        {mobileMenuOpen && (
          <nav className="border-t border-white/[0.07] bg-[#0a0920] px-5 py-5 sm:hidden">
            <div className="mx-auto flex max-w-7xl flex-col gap-1">
              {navLinks.map(([label, href]) => (
                <a
                  key={href}
                  href={href}
                  onClick={closeMobileMenu}
                  className="rounded-xl px-3 py-3 text-sm text-slate-300 transition hover:bg-white/5 hover:text-white"
                >
                  {label}
                </a>
              ))}

              <button
                onClick={() => {
                  closeMobileMenu();
                  handleEnter();
                }}
                disabled={loading}
                className="mt-2 flex items-center justify-center gap-2 rounded-xl border border-white/10 px-4 py-3 font-bold"
              >
                <LogIn size={17} />
                Masuk ke Sistem
              </button>

              <a
                href={INVITATION_URL}
                onClick={closeMobileMenu}
                className="mt-2 flex items-center justify-center gap-2 rounded-xl border border-amber-400/30 bg-amber-400/[0.08] px-4 py-3 font-bold text-amber-200"
              >
                <MailOpen size={17} />
                Undangan Digital
              </a>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={closeMobileMenu}
                className="mt-2 flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-4 py-3 font-bold"
              >
                Daftar Sekarang
                <ArrowRight size={17} />
              </a>
            </div>
          </nav>
        )}
      </header>

      <main className="relative z-10">
        {/* HERO */}
        <section
          id="beranda"
          className="mx-auto grid max-w-7xl items-center gap-16 px-5 pb-24 pt-14 sm:px-8 sm:pt-20 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10 lg:px-12 lg:pb-32 lg:pt-24"
        >
          <div>
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-violet-400/25 bg-violet-500/10 px-4 py-2">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full rounded-full bg-violet-400 opacity-50 motion-safe:animate-ping" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-violet-400" />
              </span>
              <span className="text-[10px] font-bold uppercase tracking-[0.19em] text-violet-200 sm:text-xs">
                POS dan Undangan Digital
              </span>
            </div>

            <h1 className="max-w-2xl text-4xl font-black leading-[1.1] tracking-tight sm:text-5xl lg:text-[58px]">
              Kelola Usaha Lebih{" "}
              <span className="bg-gradient-to-r from-violet-400 via-fuchsia-300 to-indigo-400 bg-clip-text text-transparent">
                Cerdas.
              </span>
              <br />
              Rayakan Momen Lebih Indah.
            </h1>

            <p className="mt-6 max-w-xl text-base leading-8 text-slate-400 sm:text-lg">
              DISBA menghadirkan dua solusi digital: sistem kasir (POS) untuk
              mengelola transaksi, stok, tim, dan laporan usaha, serta undangan
              pernikahan digital yang elegan dan mudah dibagikan.
            </p>

            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <button
                onClick={handleEnter}
                disabled={loading}
                className={btnPrimary}
              >
                <LogIn size={17} />
                {loading ? "Membuka sistem..." : "Masuk ke Sistem POS"}
              </button>

              <a
                href={INVITATION_URL}
                className={btnGold}
              >
                <MailOpen size={17} />
                Lihat Undangan Digital
              </a>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3 text-xs text-slate-500">
              <span className="flex items-center gap-2">
                <CheckCircle2 size={15} className="text-violet-400" />
                Berbasis web
              </span>
              <span className="flex items-center gap-2">
                <CheckCircle2 size={15} className="text-violet-400" />
                Nyaman dibuka di HP dan laptop
              </span>
              <span className="flex items-center gap-2">
                <CheckCircle2 size={15} className="text-violet-400" />
                Dirancang untuk berbagai usaha
              </span>
            </div>
          </div>

          {/* VISUAL: dashboard POS + undangan */}
          <div className="relative mx-auto w-full max-w-xl pb-10 lg:ml-auto">
            <div className="absolute -inset-8 rounded-full bg-violet-600/[0.15] blur-[90px]" />

            <div className="relative overflow-hidden rounded-[26px] border border-white/10 bg-[#0c0a24]/95 shadow-2xl shadow-black/40">
              <div className="flex items-center justify-between border-b border-white/[0.08] px-5 py-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-500/15 text-violet-300">
                    <ChartNoAxesCombined size={19} />
                  </div>
                  <div>
                    <p className="text-sm font-bold">Business Overview</p>
                    <p className="mt-0.5 text-[10px] text-slate-500">
                      DISBA POS Dashboard Preview
                    </p>
                  </div>
                </div>
                <span className="rounded-lg border border-white/10 px-2.5 py-1.5 text-[10px] text-slate-400">
                  Dashboard
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 p-4 sm:p-6">
                <div className="rounded-2xl border border-white/[0.07] bg-white/[0.03] p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-slate-400">Transaksi</span>
                    <ShoppingCart size={16} className="text-violet-300" />
                  </div>
                  <p className="mt-4 text-xl font-black">Penjualan</p>
                  <p className="mt-1 text-[10px] text-slate-500">
                    Kelola transaksi usaha
                  </p>
                </div>

                <div className="rounded-2xl border border-white/[0.07] bg-white/[0.03] p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-slate-400">Persediaan</span>
                    <Package size={16} className="text-fuchsia-300" />
                  </div>
                  <p className="mt-4 text-xl font-black">Inventori</p>
                  <p className="mt-1 text-[10px] text-slate-500">
                    Kelola produk dan stok
                  </p>
                </div>

                <div className="col-span-2 rounded-2xl border border-white/[0.07] bg-white/[0.03] p-4">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-bold">Ringkasan Bisnis</p>
                    <MonitorSmartphone size={18} className="text-indigo-300" />
                  </div>

                  <div className="mt-5 flex h-24 items-end gap-2 sm:h-28">
                    {[34, 52, 42, 68, 48, 76, 60, 88, 65, 96, 72, 82].map(
                      (height, index) => (
                        <div
                          key={index}
                          className="flex-1 rounded-t-md bg-gradient-to-t from-violet-700/70 to-fuchsia-400/90"
                          style={{ height: `${height}%` }}
                        />
                      )
                    )}
                  </div>
                  <p className="mt-3 text-[9px] text-slate-600">
                    Visualisasi ilustratif, contoh tampilan
                  </p>
                </div>
              </div>
            </div>

            <div className="absolute -bottom-2 right-0 origin-bottom-right rotate-[5deg] scale-[0.62] sm:-right-4 sm:scale-[0.72]">
              <InvitationPhone />
            </div>
          </div>
        </section>

        {/* STRIP LAYANAN */}
        <section className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-white/10 bg-white/10 sm:grid-cols-5">
            {[
              [ShoppingCart, "Transaksi Penjualan"],
              [Package, "Inventori dan Stok"],
              [ChartNoAxesCombined, "Laporan Bisnis"],
              [Users, "Tim dan Peran"],
              [MailOpen, "Undangan Digital"],
            ].map(([Icon, label]) => {
              const I = Icon as typeof ShoppingCart;
              return (
                <div
                  key={label as string}
                  className="flex flex-col items-center gap-3 bg-[#0a0920] px-3 py-6 text-center"
                >
                  <I size={24} className="text-violet-300" />
                  <span className="text-xs font-bold text-slate-200 sm:text-sm">
                    {label as string}
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        {/* DUA LAYANAN */}
        <section
          id="layanan"
          className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-28 lg:px-12"
        >
          <div id="tentang" className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-extrabold uppercase tracking-[0.24em] text-violet-300">
              Layanan DISBA
            </p>
            <h2 className="mt-4 text-3xl font-black tracking-tight sm:text-4xl md:text-5xl">
              Dua Solusi,{" "}
              <span className="text-violet-300">Satu Platform.</span>
            </h2>
            <p className="mt-4 text-sm leading-7 text-slate-400 sm:text-base">
              Pilih layanan yang Anda butuhkan: mengelola usaha sehari-hari
              dengan POS, atau menyebarkan kabar bahagia lewat undangan digital.
            </p>
          </div>

          <div className="mt-12 grid gap-5 lg:grid-cols-2">
            {/* POS */}
            <article className="relative flex flex-col overflow-hidden rounded-[28px] border border-violet-400/20 bg-gradient-to-br from-violet-600/[0.16] via-[#0d0b24] to-[#080716] p-7 sm:p-9">
              <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-violet-500/20 blur-[80px]" />
              <div className="relative flex flex-1 flex-col">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-violet-400/25 bg-violet-500/15 text-violet-200">
                  <ShoppingCart size={26} />
                </div>
                <h3 className="mt-6 text-2xl font-black tracking-tight sm:text-3xl">
                  DISBA POS
                </h3>
                <p className="mt-3 text-sm leading-7 text-slate-400">
                  Sistem kasir untuk mengelola transaksi, stok, tim, dan
                  laporan usaha dari satu tempat.
                </p>
                <ul className="mt-6 space-y-3 text-sm text-slate-300">
                  {[
                    "Transaksi penjualan yang praktis",
                    "Pantau stok dan produk",
                    "Laporan untuk membantu keputusan",
                    "Akun tim dengan peran berbeda",
                  ].map((item) => (
                    <li key={item} className="flex items-center gap-3">
                      <CheckCircle2 size={16} className="shrink-0 text-violet-300" />
                      {item}
                    </li>
                  ))}
                </ul>
                <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                  <button
                    onClick={handleEnter}
                    disabled={loading}
                    className={btnPrimary}
                  >
                    <LogIn size={17} />
                    {loading ? "Membuka sistem..." : "Masuk ke Sistem"}
                  </button>
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={btnGhost}
                  >
                    Daftar via WhatsApp
                  </a>
                </div>
              </div>
            </article>

            {/* UNDANGAN */}
            <article className="relative flex flex-col overflow-hidden rounded-[28px] border border-amber-400/20 bg-gradient-to-br from-[#1a342e]/60 via-[#0c1513] to-[#080716] p-7 sm:p-9">
              <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-amber-400/15 blur-[80px]" />
              <div className="relative flex flex-1 flex-col">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-amber-400/25 bg-amber-400/10 text-amber-200">
                  <MailOpen size={26} />
                </div>
                <h3 className="mt-6 text-2xl font-black tracking-tight sm:text-3xl">
                  Undangan Digital
                </h3>
                <p className="mt-3 text-sm leading-7 text-slate-400">
                  Undangan pernikahan berbentuk web yang elegan, mudah
                  dibagikan lewat WhatsApp, dan bisa disesuaikan untuk setiap
                  pasangan.
                </p>
                <ul className="mt-6 space-y-3 text-sm text-slate-300">
                  {[
                    "Nama tamu otomatis di setiap link",
                    "Musik, hitung mundur, dan peta lokasi",
                    "Konfirmasi kehadiran lewat WhatsApp",
                    "Amplop digital dengan salin rekening",
                  ].map((item) => (
                    <li key={item} className="flex items-center gap-3">
                      <CheckCircle2 size={16} className="shrink-0 text-amber-300" />
                      {item}
                    </li>
                  ))}
                </ul>
                <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                  <a
                    href={INVITATION_URL}
                    className={btnGoldSolid}
                  >
                    Lihat Undangan Digital
                    <ArrowRight size={17} />
                  </a>
                  <a
                    href={invitationWhatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={btnGhost}
                  >
                    Pesan via WhatsApp
                  </a>
                </div>
              </div>
            </article>
          </div>
        </section>

        {/* SOROTAN UNDANGAN DIGITAL */}
        <section
          id="undangan"
          className="border-y border-amber-400/10 bg-gradient-to-b from-[#0a110f]/80 to-[#060714]/60"
        >
          <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 py-20 sm:px-8 sm:py-24 lg:grid-cols-2 lg:gap-16 lg:px-12 lg:py-28">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.24em] text-amber-300">
                Undangan Digital
              </p>
              <h2 className="mt-4 text-3xl font-black leading-tight tracking-tight sm:text-4xl md:text-5xl">
                Undangan yang Elegan,{" "}
                <span className="font-serif italic text-amber-200">
                  Cukup Satu Link.
                </span>
              </h2>
              <p className="mt-5 max-w-xl text-sm leading-7 text-slate-400 sm:text-base">
                Tamu menerima link pribadi dengan nama mereka di sampul, lalu
                membuka undangan lengkap dengan musik, jadwal acara, lokasi, dan
                konfirmasi kehadiran. Tampilannya dirancang nyaman di HP.
              </p>

              <div className="mt-8 grid grid-cols-2 gap-3">
                {invitationFeatures.map(({ icon: Icon, label }) => (
                  <div
                    key={label}
                    className="flex items-center gap-3 rounded-2xl border border-white/[0.08] bg-white/[0.03] px-4 py-3.5"
                  >
                    <Icon size={18} className="shrink-0 text-amber-300" />
                    <span className="text-xs font-bold text-slate-200 sm:text-sm">
                      {label}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                <a
                  href={INVITATION_URL}
                  className={btnGoldSolid}
                >
                  Lihat Pilihan Tema
                  <ArrowRight size={17} />
                </a>
                <a
                  href={invitationWhatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={btnGhost}
                >
                  Pesan via WhatsApp
                </a>
              </div>
            </div>

            <div className="relative mx-auto flex w-full max-w-md justify-center py-6">
              <div className="absolute inset-x-10 top-10 h-72 rounded-full bg-amber-400/10 blur-[90px]" />
              <InvitationPhone className="relative" />

              <div className="absolute -left-1 top-16 hidden rounded-2xl border border-amber-300/20 bg-[#0d1a17]/95 p-4 shadow-xl sm:block">
                <p className="text-[10px] text-slate-400">Menuju hari bahagia</p>
                <div className="mt-2 flex gap-2 text-center">
                  {[
                    ["98", "Hari"],
                    ["12", "Jam"],
                    ["45", "Menit"],
                  ].map(([n, l]) => (
                    <div key={l} className="w-11 rounded-lg border border-amber-300/25 py-1.5">
                      <p className="font-serif text-lg leading-none text-amber-100">{n}</p>
                      <p className="mt-1 text-[8px] text-slate-400">{l}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="absolute -right-1 bottom-20 hidden items-center gap-3 rounded-2xl border border-amber-300/20 bg-[#0d1a17]/95 p-4 shadow-xl sm:flex">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-300">
                  <MessageCircle size={18} />
                </div>
                <div>
                  <p className="text-xs font-bold">RSVP via WhatsApp</p>
                  <p className="mt-0.5 text-[10px] text-slate-400">
                    Konfirmasi langsung ke Anda
                  </p>
                </div>
              </div>

              <p className="absolute -bottom-1 left-1/2 w-max -translate-x-1/2 text-[10px] text-slate-600">
                Contoh tampilan, nama dan tanggal dapat disesuaikan
              </p>
            </div>
          </div>
        </section>

        {/* FITUR POS */}
        <section
          id="fitur"
          className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-28 lg:px-12"
        >
          <div className="mx-auto max-w-2xl text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.035] px-4 py-2">
              <Sparkles size={14} className="text-violet-300" />
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-300">
                Fitur DISBA POS
              </span>
            </div>

            <h2 className="mt-6 text-3xl font-black tracking-tight sm:text-4xl md:text-5xl">
              Semua Lebih Teratur.
              <br />
              <span className="text-violet-300">Bisnis Lebih Terarah.</span>
            </h2>

            <p className="mt-5 text-sm leading-7 text-slate-400 sm:text-base">
              Fitur yang membantu Anda menangani kebutuhan operasional bisnis
              dari satu sistem, sesuai modul yang tersedia pada paket Anda.
            </p>
          </div>

          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:mt-16 lg:grid-cols-4">
            {features.map((feature) => {
              const Icon = feature.icon;

              return (
                <article
                  key={feature.title}
                  className="group rounded-3xl border border-white/[0.08] bg-white/[0.03] p-6 transition duration-300 hover:-translate-y-1 hover:border-violet-400/35 hover:bg-violet-500/[0.06]"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-violet-400/20 bg-violet-500/10 text-violet-300 transition group-hover:bg-violet-500/20">
                    <Icon size={22} />
                  </div>

                  <h3 className="mt-7 text-lg font-extrabold tracking-tight">
                    {feature.title}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-slate-400">
                    {feature.description}
                  </p>

                  <div className="mt-6 h-px w-10 bg-violet-400/50 transition-all group-hover:w-full" />
                </article>
              );
            })}
          </div>
        </section>

        {/* JENIS USAHA */}
        <section
          id="bisnis"
          className="border-y border-white/[0.07] bg-[#0a0920]/80"
        >
          <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24 lg:px-12">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-extrabold uppercase tracking-[0.24em] text-violet-300">
                Untuk Berbagai Jenis Usaha
              </p>

              <h2 className="mt-4 text-3xl font-black tracking-tight sm:text-4xl">
                Bisnis Anda, Solusi yang Tepat
              </h2>

              <p className="mt-4 text-sm leading-7 text-slate-400 sm:text-base">
                Dari toko kecil hingga bisnis dengan kebutuhan operasional yang
                berkembang, DISBA POS dirancang untuk mendukung beragam
                aktivitas usaha.
              </p>
            </div>

            <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
              {businessTypes.map((business) => {
                const Icon = business.icon;

                return (
                  <div
                    key={business.name}
                    className="flex flex-col items-center rounded-2xl border border-white/[0.08] bg-white/[0.03] px-3 py-7 text-center transition hover:border-violet-400/30 hover:bg-violet-500/[0.06] sm:py-9"
                  >
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-500/10 text-violet-300">
                      <Icon size={25} />
                    </div>

                    <h3 className="mt-4 text-sm font-bold sm:text-base">
                      {business.name}
                    </h3>
                  </div>
                );
              })}
            </div>

            <p className="mt-5 text-center text-xs leading-6 text-slate-500">
              Jenis usaha lainnya juga dapat dikonsultasikan dengan tim DISBA
              untuk menyesuaikan kebutuhan sistem.
            </p>
          </div>
        </section>

        {/* CARA MULAI */}
        <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24 lg:px-12">
          <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.24em] text-violet-300">
                Mulai Bersama Kami
              </p>

              <h2 className="mt-4 text-3xl font-black leading-tight tracking-tight sm:text-4xl">
                Memulai Tidak Harus Rumit.
              </h2>

              <p className="mt-5 text-sm leading-7 text-slate-400 sm:text-base">
                Ceritakan kebutuhan Anda kepada tim DISBA, baik untuk sistem
                POS maupun undangan digital. Kami bantu jelaskan pilihan
                paket, fitur, dan langkah awalnya.
              </p>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={`${btnPrimary} mt-7`}
              >
                Konsultasi via WhatsApp
                <ArrowRight size={17} />
              </a>
            </div>

            <div className="space-y-4">
              {[
                {
                  number: "01",
                  title: "Hubungi Tim DISBA",
                  description:
                    "Sampaikan kebutuhan: sistem POS untuk usaha, atau undangan digital untuk acara Anda.",
                },
                {
                  number: "02",
                  title: "Pilih Layanan dan Paket",
                  description:
                    "Diskusikan fitur dan biaya dengan admin sesuai kebutuhan Anda.",
                },
                {
                  number: "03",
                  title: "Mulai Digunakan",
                  description:
                    "Ikuti langkah pendaftaran, atau kirim data acara untuk dibuatkan undangan.",
                },
              ].map((step) => (
                <div
                  key={step.number}
                  className="flex gap-4 rounded-2xl border border-white/[0.08] bg-white/[0.03] p-5 sm:p-6"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-violet-400/25 bg-violet-500/10 text-sm font-black text-violet-300">
                    {step.number}
                  </div>

                  <div>
                    <h3 className="font-extrabold">{step.title}</h3>
                    <p className="mt-2 text-sm leading-6 text-slate-400">
                      {step.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA AKHIR */}
        <section className="px-5 pb-20 sm:px-8 sm:pb-28 lg:px-12">
          <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[30px] border border-violet-400/25 bg-gradient-to-br from-[#241257] via-[#120c33] to-[#080716] px-6 py-12 text-center sm:px-12 sm:py-16 lg:px-20 lg:py-20">
            <div className="pointer-events-none absolute -right-16 -top-32 h-72 w-72 rounded-full bg-fuchsia-500/20 blur-[90px]" />
            <div className="pointer-events-none absolute -bottom-36 -left-16 h-72 w-72 rounded-full bg-violet-500/20 blur-[90px]" />

            <div className="relative mx-auto max-w-3xl">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-violet-400/25 bg-violet-500/15 text-violet-200">
                <ShieldCheck size={26} />
              </div>

              <h2 className="mt-6 text-3xl font-black leading-tight tracking-tight sm:text-4xl md:text-5xl">
                Siap Digitalisasi Usaha dan Momen Bahagia Anda?
              </h2>

              <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-slate-300 sm:text-base">
                Kenali DISBA POS, lihat contoh undangan digital, dan temukan
                paket yang sesuai dengan kebutuhan Anda.
              </p>

              <div className="mt-8 flex flex-col flex-wrap justify-center gap-3 sm:flex-row">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={btnPrimary}
                >
                  Daftar via WhatsApp
                  <ArrowRight size={17} />
                </a>

                <button
                  onClick={handleEnter}
                  disabled={loading}
                  className={btnGhost}
                >
                  <LogIn size={17} />
                  {loading ? "Membuka sistem..." : "Sudah Punya Akun"}
                </button>

                <a
                  href={INVITATION_URL}
                  className={btnGold}
                >
                  <MailOpen size={17} />
                  Undangan Digital
                  <ChevronRight size={16} />
                </a>
              </div>

              <p className="mt-5 text-xs text-slate-500">
                Hubungi admin untuk informasi paket dan pendaftaran.
              </p>
            </div>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="relative z-10 border-t border-white/[0.07] bg-[#04040e]/80">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-5 py-8 sm:px-8 md:flex-row md:items-center md:justify-between lg:px-12">
          <a href="#beranda" className="flex items-center gap-3">
            <div className="h-10 w-10 overflow-hidden rounded-xl border border-white/10 bg-white/[0.04] p-1.5">
              <img
                src={logoDisba}
                alt="Logo DISBA"
                className="h-full w-full object-contain"
              />
            </div>

            <div>
              <p className="font-black tracking-tight">
                DISBA<span className="text-violet-400">.</span>POS
              </p>
              <p className="mt-1 text-[10px] text-slate-500">
                POS &amp; Undangan Digital
              </p>
            </div>
          </a>

          <div className="flex flex-wrap gap-x-5 gap-y-3 text-xs text-slate-500">
            <a href="#layanan" className="transition hover:text-white">
              Layanan
            </a>
            <a href="#fitur" className="transition hover:text-white">
              Fitur POS
            </a>
            <a href="#bisnis" className="transition hover:text-white">
              Jenis Usaha
            </a>
            <a
              href={INVITATION_URL}
              className="transition hover:text-white"
            >
              Undangan Digital
            </a>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="transition hover:text-white"
            >
              Hubungi Admin
            </a>
          </div>

          <p className="text-xs text-slate-600">
            © {new Date().getFullYear()} DISBA. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}