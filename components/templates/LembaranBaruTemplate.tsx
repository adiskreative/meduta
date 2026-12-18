"use client";

import { useEffect, useState } from "react";
import {
  ArrowUp,
  AtSign,
  CalendarDays,
  Clock,
  ExternalLink,
  Heart,
  MapPin,
  Quote,
} from "lucide-react";
import PaymentProviderLogo from "@/components/PaymentProviderLogo";
import { getBackgroundUrl, getGatePhotoUrl, resolveGatePhoto } from "@/lib/decoration";
import { useBackgroundMusic, MusicFab, type MusicController } from "./BackgroundMusic";
import CopyButton from "./CopyButton";
import LembaranBaruGate from "./LembaranBaruGate";
import RsvpForm from "./RsvpForm";
import { Countdown, SaveToCalendarButton } from "./SharedWidgets";
import { formatDate, formatTime, splitAgenda, type TemplateProps } from "./types";
import WishForm from "./WishForm";
import WishList from "./WishList";

/**
 * Lembaran Baru — template undangan bergaya "buku / halaman baru".
 * Konsep: setiap bagian terasa seperti membuka lembaran baru dalam sebuah buku
 * kisah cinta. Tipografi editorial serif, palet kertas hangat, penanda bab,
 * dan garis-garis halus seperti halaman buku.
 *
 * Asset wajib: /design/lembaran-baru/couple-frame.png (7.png) dipakai sebagai
 * bingkai/dekorasi tempat kedua mempelai pada bagian Couple.
 */

const PAPER = "#FBF7F1";
const PAPER_ALT = "#F4EEE4";
const INK = "#2C241C";
const INK_SOFT = "#5C4E40";
const ACCENT = "#B86B4B";
const GOLD = "#B89A72";
const RULE = "#D9CCB8";

const COUPLE_FRAME = "/design/lembaran-baru/couple-frame.png";

const LB_STYLES = `
  .lb-page {
    background: ${PAPER};
    color: ${INK};
  }
  .lb-paper-texture {
    background-image:
      radial-gradient(ellipse 90% 50% at 50% 0%, rgba(255,252,246,0.9) 0%, rgba(251,247,241,0) 70%),
      linear-gradient(180deg, ${PAPER} 0%, ${PAPER_ALT} 100%);
  }
  .lb-rule {
    height: 1px;
    background: linear-gradient(90deg, transparent 0%, ${RULE} 15%, ${RULE} 85%, transparent 100%);
  }
  .lb-chapter {
    font-family: var(--font-serif-elegant), Georgia, serif;
    font-size: 10px;
    letter-spacing: 0.5em;
    text-transform: uppercase;
    color: ${GOLD};
  }
  .lb-title {
    font-family: var(--font-serif-elegant), Georgia, serif;
    color: ${INK};
    font-weight: 400;
    line-height: 1.15;
    letter-spacing: 0.01em;
  }
  .lb-body {
    color: ${INK_SOFT};
    line-height: 1.85;
  }
  .lb-card {
    background: #FFFCF8;
    border: 1px solid #E6DACA;
    box-shadow: 0 8px 28px rgba(60, 42, 24, 0.06);
  }
  .lb-reveal {
    opacity: 0;
    transform: translateX(-36px);
    transition: opacity 0.7s ease, transform 0.7s ease;
  }
  .lb-reveal.lb-visible {
    opacity: 1;
    transform: translateX(0);
  }
  .lb-reveal.lb-slide-right {
    transform: translateX(36px);
  }
  .lb-reveal.lb-slide-left {
    transform: translateX(-36px);
  }
  .lb-reveal.lb-slide-right.lb-visible,
  .lb-reveal.lb-slide-left.lb-visible {
    opacity: 1;
    transform: translateX(0);
  }
  .lb-stagger > .lb-reveal:nth-child(2) { transition-delay: 0.08s; }
  .lb-stagger > .lb-reveal:nth-child(3) { transition-delay: 0.16s; }
  .lb-stagger > .lb-reveal:nth-child(4) { transition-delay: 0.24s; }
  @keyframes lbFloat {
    0%, 100% { transform: translateY(0px); }
    50% { transform: translateY(-5px); }
  }
  .lb-float { animation: lbFloat 5s ease-in-out infinite; }
  @keyframes lbSoftPulse {
    0%, 100% { opacity: 0.55; }
    50% { opacity: 1; }
  }
  .lb-soft-pulse { animation: lbSoftPulse 2.8s ease-in-out infinite; }
  @media (prefers-reduced-motion: reduce) {
    .lb-reveal { opacity: 1 !important; transform: none !important; transition: none !important; }
    .lb-float, .lb-soft-pulse { animation: none !important; }
  }
`;

function useReveal() {
  useEffect(() => {
    const els = Array.from(document.querySelectorAll(".lb-reveal"));
    // Selang-seling arah slide kiri/kanan untuk semua elemen reveal
    // (kecuali yang sudah punya arah eksplisit).
    let autoIndex = 0;
    els.forEach((el) => {
      if (!el.classList.contains("lb-slide-left") && !el.classList.contains("lb-slide-right")) {
        el.classList.add(autoIndex % 2 === 0 ? "lb-slide-left" : "lb-slide-right");
        autoIndex += 1;
      }
    });

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add("lb-visible");
            io.unobserve(e.target);
          }
        }
      },
      { threshold: 0.12 },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
}

export default function LembaranBaruTemplate(props: TemplateProps) {
  const isEmbed = !!props.embedded;
  const [gateOpen, setGateOpen] = useState(isEmbed);
  const music = useBackgroundMusic(isEmbed ? undefined : props.data.musicUrl);

  return (
    <LembaranBaruShell
      {...props}
      data={isEmbed ? { ...props.data, musicUrl: undefined } : props.data}
      gateOpen={gateOpen}
      onGateOpen={() => {
        setGateOpen(true);
        music.play();
      }}
      music={music}
    />
  );
}

function LembaranBaruShell({
  invitationId,
  guestName,
  data,
  isPublished,
  wishes,
  decorations,
  gateOpen = true,
  onGateOpen,
  music,
}: TemplateProps & { gateOpen?: boolean; onGateOpen?: () => void; music?: MusicController }) {
  useReveal();

  if (!isPublished) {
    return <DraftNotice />;
  }

  const groom = data.groom;
  const bride = data.bride;
  const agenda = splitAgenda(data.events, {
    date: data.eventDate,
    time: data.eventTime,
    venue: [data.venueName, data.location].filter(Boolean).join(", "),
    mapUrl: data.locationMap,
  });
  const events = agenda.additional;
  const story = data.story ?? [];
  const gallery = data.gallery ?? [];
  const gifts = data.gifts ?? [];

  const bgUrl = data.backgroundUrl || getBackgroundUrl(decorations);
  const gatePhoto = resolveGatePhoto({
    gatePhotoUrl: data?.gatePhotoUrl,
    adminGatePhotoUrl: getGatePhotoUrl(decorations),
    groomPhotoUrl: data?.groom?.photoUrl,
    bridePhotoUrl: data?.bride?.photoUrl,
    firstGalleryUrl: data?.gallery?.[0]?.url,
  });

  const groomFirst = data.coupleOrder !== "bride-first";
  const leftPerson = groomFirst ? groom : bride;
  const rightPerson = groomFirst ? bride : groom;
  const leftLabel = groomFirst ? "Mempelai Pria" : "Mempelai Wanita";
  const rightLabel = groomFirst ? "Mempelai Wanita" : "Mempelai Pria";

  return (
    <div className="lb-page relative min-h-screen overflow-x-hidden font-sans">
      <style>{LB_STYLES}</style>

      {/* Latar kertas / foto opsional */}
      {bgUrl ? (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={bgUrl}
            alt=""
            className="pointer-events-none fixed inset-0 z-0 h-full w-full object-cover"
          />
          <div
            className="pointer-events-none fixed inset-0 z-0"
            style={{ background: "linear-gradient(180deg, rgba(251,247,241,0.88) 0%, rgba(244,238,228,0.82) 50%, rgba(251,247,241,0.90) 100%)" }}
          />
        </>
      ) : (
        <div className="lb-paper-texture pointer-events-none fixed inset-0 z-0" />
      )}

      {/* Garis tepi buku kiri (nuansa lembaran) */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-y-0 left-0 z-[1] hidden w-8 md:block"
        style={{ background: "linear-gradient(90deg, rgba(92,70,52,0.07) 0%, transparent 100%)" }}
      />

      {!gateOpen ? (
        <LembaranBaruGate
          groomNick={groom?.nickname ?? groom?.name}
          brideNick={bride?.nickname ?? bride?.name}
          guestName={guestName}
          eventDate={data.eventDate}
          onOpen={onGateOpen}
        />
      ) : null}

      <main className="relative z-10">
        <HeroSection
          groomNick={groom?.nickname ?? groom?.name}
          brideNick={bride?.nickname ?? bride?.name}
          eventDate={agenda.main.date}
          venue={agenda.main.venue}
          gatePhoto={gatePhoto}
        />

        {groom?.name || bride?.name ? (
          <CoupleSection
            leftPerson={leftPerson}
            rightPerson={rightPerson}
            leftLabel={leftLabel}
            rightLabel={rightLabel}
          />
        ) : null}

        <CountdownSection eventDate={agenda.main.date} eventName={data.eventName} />

        {!data.quoteHidden ? (
          <QuoteSection
            title={data.quoteTitle}
            text={data.quoteText}
            source={data.quoteSource}
          />
        ) : null}

        <EventsSection main={agenda.main} events={events} />

        {story.length > 0 ? <StorySection story={story} /> : null}

        {gallery.length > 0 ? <GallerySection gallery={gallery} /> : null}

        {gifts.length > 0 ? <GiftsSection gifts={gifts} /> : null}

        <RsvpSection invitationId={invitationId} guestName={guestName} />

        <WishesSection invitationId={invitationId} wishes={wishes} />

        <ClosingSection text={data.customMessage} invitedBy={data.invitedBy} />

        <Footer groomName={groom?.name} brideName={bride?.name} />
      </main>

      {data.musicUrl && music ? (
        <div className="fixed right-5 bottom-6 z-40 flex flex-col gap-3">
          <MusicFab
            isPlaying={music.isPlaying}
            onToggle={music.toggle}
            positionClassName="relative z-50"
            buttonClassName="border border-[#CDBA9E] bg-[#2C241C] text-[#F6F1E8] shadow-[0_8px_20px_rgba(44,36,28,0.25)]"
            playingIconClassName="h-5 w-5 text-[#E8D6B8]"
            pausedIconClassName="h-5 w-5 opacity-75"
          />
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            aria-label="Kembali ke atas"
            className="flex h-12 w-12 items-center justify-center rounded-full border border-[#CDBA9E] bg-[#FBF7F1] text-[#2C241C] shadow-[0_8px_20px_rgba(44,36,28,0.12)] transition-transform duration-300 hover:scale-105"
          >
            <ArrowUp className="h-5 w-5" />
          </button>
        </div>
      ) : null}
    </div>
  );
}

function DraftNotice() {
  return (
    <div className="lb-page lb-paper-texture flex min-h-screen flex-col items-center justify-center gap-3 px-6 text-center">
      <Heart className="h-8 w-8" style={{ color: ACCENT }} />
      <p className="lb-title text-2xl">Undangan Belum Dipublikasikan</p>
      <p className="text-sm" style={{ color: INK_SOFT }}>
        Pemilik undangan belum mengaktifkan halaman ini. Silakan hubungi kedua mempelai.
      </p>
    </div>
  );
}

function ChapterHeading({
  chapter,
  title,
  desc,
  light = false,
}: {
  chapter: string;
  title: string;
  desc?: string;
  light?: boolean;
}) {
  return (
    <div className="lb-reveal mx-auto mb-10 max-w-2xl text-center">
      <p className="lb-chapter">{chapter}</p>
      <div className="mx-auto mt-4 flex items-center justify-center gap-3">
        <span className="h-px w-10" style={{ background: light ? "rgba(246,241,232,0.35)" : RULE }} />
        <span className="h-1.5 w-1.5 rotate-45" style={{ border: `1px solid ${light ? "rgba(246,241,232,0.5)" : GOLD}` }} />
        <span className="h-px w-10" style={{ background: light ? "rgba(246,241,232,0.35)" : RULE }} />
      </div>
      <h2 className={`lb-title mt-5 text-3xl sm:text-4xl ${light ? "text-[#F6F1E8]" : ""}`}>{title}</h2>
      {desc ? (
        <p className={`mx-auto mt-4 max-w-lg text-sm leading-relaxed ${light ? "text-[#E6DACA]/80" : "text-[#6A5C4E]"}`}>
          {desc}
        </p>
      ) : null}
    </div>
  );
}

function PageDivider() {
  return (
    <div className="mx-auto flex max-w-5xl items-center gap-4 px-6">
      <div className="lb-rule flex-1" />
      <span className="font-[family-name:var(--font-serif-elegant)] text-xs tracking-[0.3em] text-[#B9A98A]">
        ❦
      </span>
      <div className="lb-rule flex-1" />
    </div>
  );
}
function HeroSection({
  groomNick,
  brideNick,
  eventDate,
  venue,
  gatePhoto,
}: {
  groomNick?: string;
  brideNick?: string;
  eventDate?: string;
  venue?: string;
  gatePhoto?: string;
}) {
  const g = groomNick || "Mempelai Pria";
  const b = brideNick || "Mempelai Wanita";
  const dateLabel = eventDate
    ? new Date(eventDate).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })
    : "";

  return (
    <section className="relative flex min-h-[100svh] items-center justify-center overflow-hidden px-6 py-20">
      <div className="relative z-10 mx-auto grid w-full max-w-5xl items-center gap-10 md:grid-cols-2 md:gap-14">
        {/* Sisi teks */}
        <div className="lb-reveal order-2 text-center md:order-1 md:text-left">
          <p className="lb-chapter">Sebuah Lembaran Baru</p>
          <h1 className="lb-title mt-5 text-[44px] sm:text-[56px] md:text-[64px]">
            {g}
            <span className="mt-1 block text-[0.55em] italic tracking-normal" style={{ color: ACCENT }}>
              &amp; {b}
            </span>
          </h1>
          <div className="mt-7 flex items-center gap-4 md:justify-start justify-center">
            <span className="h-px w-12" style={{ background: GOLD }} />
            <p className="font-[family-name:var(--font-serif-elegant)] text-sm tracking-[0.2em] text-[#6E5C4A] uppercase">
              {dateLabel || "Segera Menikah"}
            </p>
          </div>
          {venue ? (
            <p className="lb-body mt-5 max-w-md text-sm md:mx-0 mx-auto">
              {venue}
            </p>
          ) : null}
          <p className="mt-10 text-[11px] tracking-[0.35em] text-[#9A8A78] uppercase">
            Gulir untuk membuka kisah kami
          </p>
          <div className="mt-4 flex md:justify-start justify-center">
            <span className="lb-soft-pulse inline-block h-10 w-px" style={{ background: GOLD }} />
          </div>
        </div>

        {/* Sisi foto editorial */}
        <div className="lb-reveal order-1 md:order-2">
          <div className="relative mx-auto max-w-[380px]">
            {/* bingkai buku */}
            <div className="relative aspect-[4/5] overflow-hidden border border-[#D8CBB5] bg-[#EDE6DA] p-3 shadow-[0_18px_50px_rgba(60,42,24,0.12)]">
              <div className="relative h-full w-full overflow-hidden bg-[#DDD2C0]">
                {gatePhoto ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={gatePhoto} alt="Foto mempelai" className="h-full w-full object-cover grayscale-[15%] sepia-[10%]" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center" style={{ background: "linear-gradient(160deg, #EDE5D6 0%, #D9CCB8 100%)" }}>
                    <div className="text-center">
                      <p className="font-[family-name:var(--font-serif-elegant)] text-5xl italic" style={{ color: "#B9A98A" }}>
                        {g.charAt(0)} &amp; {b.charAt(0)}
                      </p>
                      <p className="mt-3 text-[10px] tracking-[0.35em] text-[#A09080] uppercase">Our Story</p>
                    </div>
                  </div>
                )}
                {/* overlay kertas hangat */}
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#2C241C]/25 via-transparent to-[#FBF7F1]/10" />
              </div>
              {/* caption kecil seperti buku */}
              <div className="absolute right-5 bottom-5 left-5 flex items-end justify-between">
                <span className="bg-[#FBF7F1]/90 px-3 py-1.5 font-[family-name:var(--font-serif-elegant)] text-[10px] tracking-[0.25em] text-[#5C4E40] uppercase shadow-sm">
                  The Beginning
                </span>
              </div>
            </div>
            {/* dekorasi garis "halaman" di belakang */}
            <div aria-hidden className="pointer-events-none absolute -right-2 top-3 -bottom-2 w-full border border-[#D8CBB5]/60 bg-[#F3EBDF]" style={{ zIndex: -1 }} />
            <div aria-hidden className="pointer-events-none absolute -right-4 top-6 -bottom-4 w-full border border-[#D8CBB5]/35 bg-[#EFE7D9]" style={{ zIndex: -2 }} />
          </div>
        </div>
      </div>
    </section>
  );
}

type Person = {
  name?: string;
  nickname?: string;
  childOf?: string;
  parentName?: string;
  bio?: string;
  instagram?: string;
  photoUrl?: string;
};

function CoupleSection({
  leftPerson,
  rightPerson,
  leftLabel,
  rightLabel,
}: {
  leftPerson?: Person;
  rightPerson?: Person;
  leftLabel: string;
  rightLabel: string;
}) {
  return (
    <section className="relative px-6 py-20 sm:py-24" style={{ background: PAPER_ALT }}>
      <div className="mx-auto max-w-5xl">
        <ChapterHeading
          chapter="Bab I"
          title="Kedua Mempelai"
          desc="Dengan memohon rahmat dan ridho Tuhan Yang Maha Esa, kami bermaksud menyelenggarakan pernikahan kami."
        />

        <div className="grid items-start gap-10 lg:grid-cols-[1fr_auto_1fr] lg:gap-6">
          {/* Mempelai kiri */}
          <div className="lb-reveal order-2 text-center lg:order-1 lg:pt-10 lg:text-right">
            <PersonInfo person={leftPerson} label={leftLabel} align="right" />
          </div>

          {/* Frame foto pasangan - asset wajib 7.png */}
          <div className="order-1 flex justify-center lg:order-2">
            <div className="relative w-full max-w-[340px] sm:max-w-[360px]">
              {/* "lembaran" belakang frame */}
              <div className="absolute -inset-3 rotate-[-1.2deg] border border-[#D8CBB5]/60 bg-[#FBF7F1]" aria-hidden />
              <div className="absolute -inset-3 rotate-[1deg] border border-[#D8CBB5]/35 bg-[#F6F0E6]" aria-hidden />
              <div className="relative overflow-hidden border border-[#D2C4AA] bg-[#E8DFD0] shadow-[0_16px_40px_rgba(60,42,24,0.14)]">
                {/* Area foto: dua mempelai (asset 7.png sebagai tempat/bingkai kedua mempelai) */}
                <div className="relative aspect-[1080/2340] w-full">
                  {/* Frame 7.png sebagai dasar visual */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={COUPLE_FRAME}
                    alt="Bingkai kedua mempelai"
                    className="absolute inset-0 z-0 h-full w-full object-cover"
                  />

                  {/* Foto mempelai diletakkan di atas frame pada area tengah */}
                  <div className="absolute inset-x-[20%] top-[15%] bottom-[15%] z-10 flex flex-col gap-[4%]">
                    <div className="lb-reveal lb-slide-left relative min-h-0 flex-1 overflow-hidden rounded-[6px] border border-[#F6F1E8]/70 bg-[#DDD2C0]/30 shadow-[0_6px_18px_rgba(44,36,28,0.18)]">
                      <PhotoSlot person={leftPerson} side="single" />
                      <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#2C241C]/55 via-[#2C241C]/10 to-transparent px-3 pb-3 pt-10">
                        <p className="text-center font-[family-name:var(--font-serif-elegant)] text-sm tracking-wide text-[#F6F1E8]">
                          {leftPerson?.nickname || leftPerson?.name || "Mempelai"}
                        </p>
                      </div>
                    </div>
                    <div className="lb-reveal lb-slide-right relative min-h-0 flex-1 overflow-hidden rounded-[6px] border border-[#F6F1E8]/70 bg-[#DDD2C0]/30 shadow-[0_6px_18px_rgba(44,36,28,0.18)]">
                      <PhotoSlot person={rightPerson} side="single" />
                      <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#2C241C]/55 via-[#2C241C]/10 to-transparent px-3 pb-3 pt-10">
                        <p className="text-center font-[family-name:var(--font-serif-elegant)] text-sm tracking-wide text-[#F6F1E8]">
                          {rightPerson?.nickname || rightPerson?.name || "Mempelai"}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* sapuan hangat agar menyatu */}
                  <div className="pointer-events-none absolute inset-0 z-[11] bg-gradient-to-b from-[#FBF7F1]/6 via-transparent to-[#2C241C]/10 mix-blend-multiply" />
                </div>
              </div>
              <p className="mt-4 text-center font-[family-name:var(--font-serif-elegant)] text-[11px] italic tracking-[0.15em] text-[#8A7A68]">
                Dua hati, satu kisah baru
              </p>
            </div>
          </div>

          {/* Mempelai kanan */}
          <div className="lb-reveal order-3 text-center lg:pt-10 lg:text-left">
            <PersonInfo person={rightPerson} label={rightLabel} align="left" />
          </div>
        </div>
      </div>
    </section>
  );
}

function PhotoSlot({ person, side }: { person?: Person; side: "left" | "right" | "single" }) {
  const name = person?.name || "Mempelai";
  const initial = name.charAt(0).toUpperCase();
  const photo = person?.photoUrl;

  return (
    <div className={`relative h-full overflow-hidden bg-[#DDD2C0] ${side === "single" ? "w-full" : "w-1/2"}`}>
      {photo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={photo}
          alt={name}
          className="h-full w-full object-cover"
          style={{ objectPosition: "center 20%" }}
        />
      ) : (
        <div
          className="flex h-full w-full flex-col items-center justify-center gap-2"
          style={{ background: "linear-gradient(180deg, #E7DDD0 0%, #D6CABB 100%)" }}
        >
          <span className="font-[family-name:var(--font-serif-elegant)] text-5xl italic text-[#B8A892]">
            {initial}
          </span>
          <span className="text-[10px] tracking-[0.25em] text-[#A09080] uppercase">Foto Mempelai</span>
        </div>
      )}
      {/* pembatas tengah halus (hanya mode berdampingan) */}
      {side === "left" ? (
        <span aria-hidden className="absolute top-0 right-0 bottom-0 w-px bg-[#FBF7F1]/40" />
      ) : null}
    </div>
  );
}

function PersonInfo({
  person,
  label,
  align,
}: {
  person?: Person;
  label: string;
  align: "left" | "right";
}) {
  const alignClass =
    align === "right"
      ? "lg:items-end lg:text-right items-center text-center"
      : "lg:items-start lg:text-left items-center text-center";
  return (
    <div className={`flex flex-col ${alignClass}`}>
      <p className="text-[10px] tracking-[0.4em] text-[#A0866A] uppercase">{label}</p>
      <h3 className="lb-title mt-3 text-3xl sm:text-4xl">{person?.name || "Nama Mempelai"}</h3>
      {person?.childOf ? (
        <p className="mt-4 text-sm leading-relaxed text-[#6A5C4E]">
          {person.childOf}
          {person.parentName ? (
            <>
              <br />
              <span className="font-medium text-[#4A3E33]">{person.parentName}</span>
            </>
          ) : null}
        </p>
      ) : null}
      {person?.bio ? (
        <p className="mt-3 max-w-xs text-sm italic leading-relaxed text-[#7A6C5E]">{person.bio}</p>
      ) : null}
      {person?.instagram ? (
        <a
          href={`https://instagram.com/${person.instagram.replace(/^@/, "")}`}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex items-center gap-2 text-xs tracking-[0.15em] text-[#8A6A52] transition-colors hover:text-[#B86B4B]"
        >
          <AtSign className="h-3.5 w-3.5" />
          {person.instagram.replace(/^@/, "")}
        </a>
      ) : null}
    </div>
  );
}
function CountdownSection({ eventDate, eventName }: { eventDate?: string; eventName?: string }) {
  if (!eventDate) return null;
  return (
    <section className="px-6 py-20 sm:py-24">
      <div className="mx-auto max-w-3xl">
        <ChapterHeading
          chapter="Bab II"
          title="Menuju Hari Bahagia"
          desc="Hitung mundur menuju momen yang kami nanti-nantikan."
        />
        <div className="lb-reveal mx-auto max-w-xl">
          <Countdown
            target={eventDate}
            valueClass="text-3xl sm:text-4xl font-[family-name:var(--font-serif-elegant)] text-[#2C241C]"
            labelClass="text-[10px] sm:text-[11px] tracking-[0.2em] text-[#7A6A58]"
            boxClass="border border-[#DDD0BB] bg-[#FFFCF8] rounded-[2px]"
          />
          <div className="mt-8 flex justify-center">
            <SaveToCalendarButton
              title={eventName || "Pernikahan"}
              date={eventDate}
              className="inline-flex items-center gap-2 rounded-[2px] border border-[#CDBA9E] bg-[#2C241C] px-6 py-3 text-[11px] tracking-[0.2em] text-[#F6F1E8] uppercase transition-colors hover:bg-[#3D3328]"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

function QuoteSection({ title, text, source }: { title?: string; text?: string; source?: string }) {
  const quoteText =
    text ||
    "Dan di antara tanda-tanda (kebesaran)-Nya ialah Dia menciptakan pasangan-pasangan untukmu dari jenismu sendiri, agar kamu cenderung dan merasa tenteram kepadanya.";
  const quoteSource = source || "QS. Ar-Rum: 21";
  const quoteTitle = title || "Sepenggal Doa";

  return (
    <section className="px-6 py-20 sm:py-24" style={{ background: PAPER_ALT }}>
      <div className="mx-auto max-w-3xl text-center">
        <div className="lb-reveal">
          <p className="lb-chapter">{quoteTitle}</p>
          <div className="mx-auto mt-8 max-w-2xl">
            <Quote className="mx-auto mb-5 h-8 w-8 text-[#C9B89A]" />
            <p className="font-[family-name:var(--font-serif-elegant)] text-xl leading-[1.9] text-[#3D332A] sm:text-2xl sm:leading-[1.9]">
              &ldquo;{quoteText}&rdquo;
            </p>
            <div className="mx-auto mt-8 flex items-center justify-center gap-3">
              <span className="h-px w-8" style={{ background: GOLD }} />
              <p className="text-[11px] tracking-[0.3em] text-[#7A6A58] uppercase">{quoteSource}</p>
              <span className="h-px w-8" style={{ background: GOLD }} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function EventsSection({
  main,
  events,
}: {
  main: { date?: string; time?: string; venue?: string; mapUrl?: string };
  events: { id: string; title?: string; date?: string; time?: string; location?: string; locationMap?: string }[];
}) {
  const hasMain = main.date || main.time || main.venue;
  if (!hasMain && events.length === 0) return null;

  return (
    <section className="px-6 py-20 sm:py-24">
      <div className="mx-auto max-w-5xl">
        <ChapterHeading
          chapter="Bab III"
          title="Rangkaian Acara"
          desc="Dengan segala hormat, kami mengundang Bapak/Ibu/Saudara/i untuk hadir dalam acara kami."
        />

        <div className="lb-stagger mx-auto grid max-w-4xl gap-6 md:grid-cols-2">
          {hasMain ? (
            <div className="lb-reveal lb-card relative overflow-hidden p-8 sm:p-9">
              <div className="absolute top-0 left-0 h-full w-1" style={{ background: `linear-gradient(180deg, ${GOLD}, ${ACCENT})` }} />
              <p className="text-[10px] tracking-[0.4em] text-[#A0866A] uppercase">Acara Utama</p>
              <h3 className="lb-title mt-3 text-2xl sm:text-3xl">Hari Bahagia</h3>
              <div className="mt-6 space-y-4 text-sm text-[#5C4E40]">
                {main.date ? (
                  <div className="flex items-start gap-3">
                    <CalendarDays className="mt-0.5 h-4 w-4 flex-none text-[#B89A72]" />
                    <span>{formatDate(main.date)}</span>
                  </div>
                ) : null}
                {main.time ? (
                  <div className="flex items-start gap-3">
                    <Clock className="mt-0.5 h-4 w-4 flex-none text-[#B89A72]" />
                    <span>{formatTime(main.time)}</span>
                  </div>
                ) : null}
                {main.venue ? (
                  <div className="flex items-start gap-3">
                    <MapPin className="mt-0.5 h-4 w-4 flex-none text-[#B89A72]" />
                    <span className="leading-relaxed">{main.venue}</span>
                  </div>
                ) : null}
              </div>
              {main.mapUrl ? (
                <a
                  href={main.mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-7 inline-flex items-center gap-2 border-b border-[#CDBA9E] pb-0.5 text-[11px] tracking-[0.15em] text-[#6A5540] uppercase transition-colors hover:text-[#B86B4B]"
                >
                  Lihat Lokasi <ExternalLink className="h-3.5 w-3.5" />
                </a>
              ) : null}
            </div>
          ) : null}

          {events.map((ev) => (
            <div key={ev.id} className="lb-reveal lb-card relative overflow-hidden p-8 sm:p-9">
              <div className="absolute top-0 left-0 h-full w-1" style={{ background: "linear-gradient(180deg, #D8CBB5, #B9A98A)" }} />
              <p className="text-[10px] tracking-[0.4em] text-[#A0866A] uppercase">Rangkaian Acara</p>
              <h3 className="lb-title mt-3 text-2xl sm:text-3xl">{ev.title || "Acara"}</h3>
              <div className="mt-6 space-y-4 text-sm text-[#5C4E40]">
                {ev.date ? (
                  <div className="flex items-start gap-3">
                    <CalendarDays className="mt-0.5 h-4 w-4 flex-none text-[#B89A72]" />
                    <span>{formatDate(ev.date)}</span>
                  </div>
                ) : null}
                {ev.time ? (
                  <div className="flex items-start gap-3">
                    <Clock className="mt-0.5 h-4 w-4 flex-none text-[#B89A72]" />
                    <span>{formatTime(ev.time)}</span>
                  </div>
                ) : null}
                {ev.location ? (
                  <div className="flex items-start gap-3">
                    <MapPin className="mt-0.5 h-4 w-4 flex-none text-[#B89A72]" />
                    <span className="leading-relaxed">{ev.location}</span>
                  </div>
                ) : null}
              </div>
              {ev.locationMap ? (
                <a
                  href={ev.locationMap}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-7 inline-flex items-center gap-2 border-b border-[#CDBA9E] pb-0.5 text-[11px] tracking-[0.15em] text-[#6A5540] uppercase transition-colors hover:text-[#B86B4B]"
                >
                  Lihat Lokasi <ExternalLink className="h-3.5 w-3.5" />
                </a>
              ) : null}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
function StorySection({ story }: { story: { id: string; date?: string; title?: string; description?: string }[] }) {
  return (
    <section className="px-6 py-20 sm:py-24" style={{ background: PAPER_ALT }}>
      <div className="mx-auto max-w-4xl">
        <ChapterHeading
          chapter="Bab IV"
          title="Kisah Kami"
          desc="Setiap pertemuan adalah takdir, dan setiap langkah membawa kami ke lembaran ini."
        />
        <div className="relative mx-auto max-w-3xl">
          {/* garis vertikal */}
          <div className="absolute top-0 bottom-0 left-4 w-px bg-[#D8CBB5] sm:left-1/2 sm:-translate-x-px" />
          <div className="space-y-10">
            {story.map((item, index) => {
              const isLeft = index % 2 === 0;
              return (
                <div key={item.id} className="lb-reveal relative sm:grid sm:grid-cols-2 sm:gap-10">
                  {/* dot */}
                  <span className="absolute left-4 top-1.5 z-10 flex h-3 w-3 -translate-x-1/2 items-center justify-center rounded-full border-2 border-[#B89A72] bg-[#FBF7F1] sm:left-1/2" />
                  <div className={`pl-10 sm:pl-0 ${isLeft ? "sm:pr-10 sm:text-right" : "sm:col-start-2 sm:pl-10"}`}>
                    {item.date ? (
                      <p className="text-[10px] tracking-[0.3em] text-[#A0866A] uppercase">{item.date}</p>
                    ) : null}
                    <h3 className="lb-title mt-2 text-2xl">{item.title || "Momen Berharga"}</h3>
                    {item.description ? (
                      <p className="lb-body mt-3 text-sm">{item.description}</p>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

function GallerySection({ gallery }: { gallery: { id: string; url: string; caption?: string }[] }) {
  const [lightbox, setLightbox] = useState<string | null>(null);
  return (
    <section className="px-6 py-20 sm:py-24">
      <div className="mx-auto max-w-5xl">
        <ChapterHeading
          chapter="Bab V"
          title="Galeri Kenangan"
          desc="Potongan-potongan kecil dari cerita yang kami tulis bersama."
        />
        <div className="columns-2 gap-3 sm:gap-4 md:columns-3">
          {gallery.map((item, i) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setLightbox(item.url)}
              className="lb-reveal group relative mb-3 block w-full overflow-hidden border border-[#DDD0BB] bg-[#E8DFD0] p-1.5 shadow-[0_6px_18px_rgba(60,42,24,0.06)] sm:mb-4"
              style={{ breakInside: "avoid" }}
              aria-label={`Buka foto ${i + 1}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.url}
                alt={item.caption || `Galeri ${i + 1}`}
                className="h-auto w-full object-cover transition-transform duration-700 group-hover:scale-[1.02]"
                loading="lazy"
              />
              {item.caption ? (
                <span className="block px-1 pb-1 pt-2 text-left font-[family-name:var(--font-serif-elegant)] text-[11px] italic text-[#7A6A58]">
                  {item.caption}
                </span>
              ) : null}
            </button>
          ))}
        </div>
      </div>

      {lightbox ? (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-[#1C1814]/90 p-4"
          role="dialog"
          aria-label="Foto galeri"
          onClick={() => setLightbox(null)}
        >
          <button
            type="button"
            onClick={() => setLightbox(null)}
            className="absolute top-5 right-5 flex h-10 w-10 items-center justify-center rounded-full border border-white/20 text-white/80 hover:bg-white/10"
            aria-label="Tutup"
          >
            ×
          </button>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={lightbox}
            alt="Foto galeri"
            className="max-h-[88vh] w-auto max-w-full border-4 border-[#FBF7F1] object-contain shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      ) : null}
    </section>
  );
}

function GiftsSection({ gifts }: { gifts: { id: string; provider: string; providerLogo?: string; name: string; accountNumber: string; holderName: string }[] }) {
  return (
    <section className="px-6 py-20 sm:py-24" style={{ background: PAPER_ALT }}>
      <div className="mx-auto max-w-4xl">
        <ChapterHeading
          chapter="Bab VI"
          title="Tanda Kasih"
          desc="Doa restu Anda merupakan karunia terindah. Namun bila berkenan memberi tanda kasih, dapat melalui:"
        />
        <div className="lb-stagger mx-auto grid max-w-3xl gap-5 sm:grid-cols-2">
          {gifts.map((gift) => (
            <div key={gift.id} className="lb-reveal lb-card p-7 text-center">
              <div className="mx-auto mb-4 flex h-10 items-center justify-center">
                <PaymentProviderLogo provider={gift.provider} />
              </div>
              <p className="text-[10px] tracking-[0.35em] text-[#A0866A] uppercase">{gift.provider}</p>
              <p className="mt-4 font-[family-name:var(--font-serif-elegant)] text-2xl tracking-wide text-[#2C241C]">
                {gift.accountNumber}
              </p>
              <p className="mt-2 text-sm text-[#6A5C4E]">a.n. {gift.holderName}</p>
              <div className="mt-5 flex justify-center">
                <CopyButton text={gift.accountNumber} className="inline-flex items-center gap-2 rounded-[2px] border border-[#D8CBB5] bg-[#FBF7F1] px-4 py-2 text-[10px] tracking-[0.2em] text-[#5C4E40] uppercase transition-colors hover:bg-[#EFE7D9]" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function RsvpSection({ invitationId, guestName }: { invitationId: string; guestName?: string }) {
  return (
    <section className="px-6 py-20 sm:py-24">
      <div className="mx-auto max-w-2xl">
        <ChapterHeading
          chapter="Bab VII"
          title="Konfirmasi Kehadiran"
          desc="Merupakan kehormatan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu."
        />
        <div className="lb-reveal lb-card p-6 sm:p-8">
          <RsvpForm
            invitationId={invitationId}
            initialName={guestName}
            accentClass="bg-[#2C241C] hover:bg-[#3D3328] text-[#F6F1E8] border border-[#2C241C]"
            borderClass="border-[#D8CBB5] bg-[#FFFCF8] text-[#2C241C] focus:border-[#B89A72] focus:ring-[#B89A72]/20"
          />
        </div>
      </div>
    </section>
  );
}

function WishesSection({ invitationId, wishes }: { invitationId: string; wishes?: TemplateProps["wishes"] }) {
  return (
    <section className="px-6 py-20 sm:py-24" style={{ background: PAPER_ALT }}>
      <div className="mx-auto max-w-2xl">
        <ChapterHeading
          chapter="Bab VIII"
          title="Ucapan & Doa"
          desc="Tinggalkan sebaris kata, menjadi bagian dari lembaran kisah kami."
        />
        <div className="lb-reveal lb-card p-6 sm:p-8">
          <WishForm
            invitationId={invitationId}
            accentClass="bg-[#2C241C] hover:bg-[#3D3328] text-[#F6F1E8] border border-[#2C241C]"
            borderClass="border-[#D8CBB5] bg-[#FFFCF8] text-[#2C241C] focus:border-[#B89A72] focus:ring-[#B89A72]/20"
          />
        </div>
        <div className="lb-reveal mt-8">
          <WishList wishes={wishes ?? []} />
        </div>
      </div>
    </section>
  );
}

function ClosingSection({ text, invitedBy }: { text?: string; invitedBy?: string }) {
  const closingText =
    text ||
    "Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir untuk memberikan doa restu. Atas kehadiran dan doa restunya, kami ucapkan terima kasih.";
  return (
    <section className="px-6 py-20 sm:py-24">
      <div className="lb-reveal mx-auto max-w-2xl text-center">
        <p className="lb-chapter">Penutup</p>
        <h2 className="lb-title mt-5 text-3xl sm:text-4xl">Terima Kasih</h2>
        <div className="mx-auto mt-6 flex items-center justify-center gap-3">
          <span className="h-px w-10" style={{ background: RULE }} />
          <Heart className="h-4 w-4 text-[#C9A6A0]" />
          <span className="h-px w-10" style={{ background: RULE }} />
        </div>
        <p className="lb-body mx-auto mt-8 max-w-xl text-sm sm:text-base">{closingText}</p>
        {invitedBy ? (
          <div className="mt-8">
            <p className="text-[10px] tracking-[0.35em] text-[#A0866A] uppercase">Turut Mengundang</p>
            <p className="mt-3 font-[family-name:var(--font-serif-elegant)] text-xl text-[#2C241C]">{invitedBy}</p>
          </div>
        ) : null}
        <p className="mt-10 font-[family-name:var(--font-serif-elegant)] text-lg italic text-[#7A6A58]">
          Sampai jumpa di hari bahagia kami
        </p>
      </div>
      <div className="mt-14">
        <PageDivider />
      </div>
    </section>
  );
}

function Footer({ groomName, brideName }: { groomName?: string; brideName?: string }) {
  const label = groomName && brideName ? `${groomName} & ${brideName}` : "Kedua Mempelai";
  return (
    <footer className="px-6 pb-10 pt-6 text-center" style={{ background: PAPER_ALT }}>
      <p className="font-[family-name:var(--font-serif-elegant)] text-2xl text-[#2C241C]">{label}</p>
      <p className="mt-3 text-[10px] tracking-[0.35em] text-[#9A8A78] uppercase">A New Chapter Begins</p>
      <p className="mt-6 text-[10px] tracking-[0.2em] text-[#B0A090]">
        @Meduta | 2026
      </p>
    </footer>
  );
}
