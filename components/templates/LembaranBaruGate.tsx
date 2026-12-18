"use client";

import { useEffect, useState } from "react";
import { BookOpen } from "lucide-react";

/**
 * LembaranBaruGate — Gerbang "buku" yang terasa seperti membuka sampul buku.
 * Konsep: halaman sampul krem hangat dengan garis tepi buku, ornamen tipografi
 * editorial, dan tombol "Buka Halaman" bergaya penanda buku.
 */
export default function LembaranBaruGate({
  groomNick,
  brideNick,
  guestName,
  eventDate,
  onOpen,
  embedded = false,
}: {
  groomNick?: string;
  brideNick?: string;
  guestName?: string;
  eventDate?: string;
  onOpen?: () => void;
  embedded?: boolean;
}) {
  const [open, setOpen] = useState(embedded);
  const [closing, setClosing] = useState(false);

  useEffect(() => {
    if (open) return;
    const original = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = original;
    };
  }, [open]);

  if (open) return null;

  const handleOpen = () => {
    if (closing) return;
    setClosing(true);
    window.setTimeout(() => {
      onOpen?.();
      setOpen(true);
    }, 900);
  };

  const g = groomNick || "Mempelai Pria";
  const b = brideNick || "Mempelai Wanita";
  const dateLabel = eventDate
    ? new Date(eventDate).toLocaleDateString("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "";

  return (
    <div
      className={`fixed inset-0 z-[70] flex items-center justify-center overflow-hidden px-4 py-8 ${closing ? "lb-gate-out" : "lb-gate-in"}`}
      style={{ background: "#EDE6DA" }}
      role="dialog"
      aria-label="Buka undangan pernikahan"
    >
      <style>{GATE_STYLES}</style>

      {/* Tekstur kertas hangat */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 80% 60% at 50% 30%, #FBF7F1 0%, #EFE7D9 55%, #E5D9C8 100%)",
        }}
      />
      {/* Garis tepi buku halus */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 left-0 w-10 sm:w-16"
        style={{
          background:
            "linear-gradient(90deg, rgba(92,70,52,0.10) 0%, rgba(92,70,52,0.03) 40%, transparent 100%)",
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-y-6 left-6 hidden w-px bg-[#C9B89A]/50 sm:block"
      />

      {/* Kartu sampul */}
      <div className="relative z-10 flex w-full max-w-[420px] flex-col items-center">
        {/* Ornamen garis atas */}
        <div className="lb-fade mb-6 flex w-full items-center gap-3" style={{ animationDelay: "0.1s" }}>
          <span className="h-px flex-1 bg-[#B9A98A]/60" />
          <span className="font-[family-name:var(--font-serif-elegant)] text-[11px] tracking-[0.45em] text-[#8A7660] uppercase">
            The Wedding Of
          </span>
          <span className="h-px flex-1 bg-[#B9A98A]/60" />
        </div>

        {/* "Sampul" utama */}
        <div
          className="lb-fade relative w-full overflow-hidden rounded-[2px] border border-[#CFC0A6] bg-[#FBF7F1] px-7 py-12 text-center shadow-[0_18px_50px_rgba(60,42,24,0.12),inset_0_0_0_1px_rgba(255,255,255,0.8)] sm:px-10 sm:py-14"
          style={{ animationDelay: "0.25s" }}
        >
          {/* Garis bingkai dalam */}
          <div className="pointer-events-none absolute inset-3 border border-[#D8CBB5]/70" />
          <div className="pointer-events-none absolute inset-[18px] border border-[#D8CBB5]/35" />

          {/* Penanda bab kecil */}
          <p className="relative font-[family-name:var(--font-serif-elegant)] text-[10px] tracking-[0.5em] text-[#A0866A] uppercase">
            Sebuah Kisah Baru
          </p>

          {/* Nama mempelai */}
          <div className="relative mt-8 space-y-2">
            <h1 className="font-[family-name:var(--font-serif-elegant)] text-[42px] leading-[1.05] font-normal tracking-wide text-[#2C241C] sm:text-[52px]">
              {g}
            </h1>
            <div className="flex items-center justify-center gap-4 py-1">
              <span className="h-px w-10 bg-[#C4A882]" />
              <span className="font-[family-name:var(--font-serif-elegant)] text-2xl italic text-[#B86B4B]">
                &amp;
              </span>
              <span className="h-px w-10 bg-[#C4A882]" />
            </div>
            <h1 className="font-[family-name:var(--font-serif-elegant)] text-[42px] leading-[1.05] font-normal tracking-wide text-[#2C241C] sm:text-[52px]">
              {b}
            </h1>
          </div>

          {/* Tanggal */}
          {dateLabel ? (
            <p className="relative mt-8 font-[family-name:var(--font-serif-elegant)] text-[13px] tracking-[0.25em] text-[#6E5C4A] uppercase">
              {dateLabel}
            </p>
          ) : null}

          {/* Ornamen bawah */}
          <div className="relative mx-auto mt-8 flex w-32 items-center gap-2">
            <span className="h-px flex-1 bg-[#C9B89A]" />
            <span className="h-1.5 w-1.5 rotate-45 border border-[#B9A98A]" />
            <span className="h-px flex-1 bg-[#C9B89A]" />
          </div>
        </div>

        {/* Nama tamu */}
        <div className="lb-fade mt-8 text-center" style={{ animationDelay: "0.45s" }}>
          <p className="text-[10px] tracking-[0.35em] text-[#7A6A58] uppercase">
            Kepada Yth.
          </p>
          <p className="mt-2 font-[family-name:var(--font-serif-elegant)] text-xl text-[#2C241C]">
            {guestName || "Tamu Undangan"}
          </p>
        </div>

        {/* Tombol buka - gaya penanda buku */}
        <button
          type="button"
          onClick={handleOpen}
          className="lb-fade group relative mt-9 inline-flex items-center gap-3 rounded-[2px] bg-[#2C241C] px-8 py-3.5 text-[11px] font-medium tracking-[0.3em] text-[#F6F1E8] uppercase shadow-[0_8px_24px_rgba(44,36,28,0.22)] transition-all duration-300 hover:bg-[#3D3328] hover:shadow-[0_10px_30px_rgba(44,36,28,0.28)] active:scale-[0.98]"
          style={{ animationDelay: "0.6s" }}
        >
          <BookOpen className="h-4 w-4 text-[#D4B896]" />
          <span>Buka Halaman</span>
          {/* ekor penanda buku */}
          <span
            aria-hidden
            className="pointer-events-none absolute -bottom-2 left-1/2 h-4 w-4 -translate-x-1/2 rotate-45 bg-[#2C241C] transition-colors duration-300 group-hover:bg-[#3D3328]"
          />
        </button>

        <p className="lb-fade mt-8 text-[10px] tracking-[0.2em] text-[#9A8A78]" style={{ animationDelay: "0.75s" }}>
          Ketuk untuk membuka lembaran baru
        </p>
      </div>
    </div>
  );
}

const GATE_STYLES = `
  @keyframes lbGateIn {
    from { opacity: 0; }
    to { opacity: 1; }
  }
  .lb-gate-in { animation: lbGateIn 0.6s ease-out both; }
  @keyframes lbGateOut {
    0% { opacity: 1; transform: translateY(0) scale(1); filter: blur(0px); }
    60% { opacity: 1; transform: translateY(-2%) scale(0.995); }
    100% { opacity: 0; transform: translateY(-6%) scale(0.99); filter: blur(2px); }
  }
  .lb-gate-out {
    animation: lbGateOut 0.9s cubic-bezier(0.4, 0, 0.2, 1) forwards;
    pointer-events: none;
  }
  @keyframes lbFadeUp {
    from { opacity: 0; transform: translateY(14px); }
    to { opacity: 1; transform: translateY(0); }
  }
  .lb-fade {
    opacity: 0;
    animation: lbFadeUp 0.9s cubic-bezier(0.22, 1, 0.36, 1) forwards;
  }
  @media (prefers-reduced-motion: reduce) {
    .lb-gate-in, .lb-gate-out, .lb-fade { animation: none !important; opacity: 1 !important; transform: none !important; }
  }
`;
