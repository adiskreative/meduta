import Link from "next/link";
import { Heart, MessageCircle, Sparkles, ArrowUpRight } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { isExpired } from "@/lib/premium";

type InvitationData = {
  eventName?: string;
  eventDate?: string;
  groom?: { name?: string; nickname?: string; photoUrl?: string };
  bride?: { name?: string; nickname?: string; photoUrl?: string };
};

function readInvitationData(value: unknown): InvitationData {
  if (!value || typeof value !== "object") return {};
  return value as InvitationData;
}

function formatDate(value?: string): string {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

function formatRelative(value: Date): string {
  const diff = Date.now() - value.getTime();
  const minutes = Math.floor(diff / 60_000);
  if (minutes < 1) return "baru saja";
  if (minutes < 60) return `${minutes} menit lalu`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} jam lalu`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days} hari lalu`;
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(value);
}

export default async function LiveCommunity() {
  const invitations = await prisma.invitation.findMany({
    where: {
      status: "published",
    },
    select: {
      id: true,
      slug: true,
      expiresAt: true,
      data: true,
      template: { select: { name: true, componentKey: true } },
      wishes: {
        where: { isHidden: false },
        orderBy: { createdAt: "desc" },
        take: 3,
        select: {
          id: true,
          guestName: true,
          message: true,
          createdAt: true,
        },
      },
      _count: {
        select: { wishes: { where: { isHidden: false } } },
      },
    },
    orderBy: { updatedAt: "desc" },
    take: 12,
  });

  const visible = invitations
    .filter((item) => !isExpired(item.expiresAt))
    .slice(0, 6)
    .map((item) => {
      const data = readInvitationData(item.data);
      return {
        id: item.id,
        slug: item.slug,
        templateName: item.template?.name ?? "Template Meduta",
        templateKey: item.template?.componentKey ?? "",
        eventName: data.eventName || "Undangan Pernikahan",
        eventDate: formatDate(data.eventDate),
        couple:
          [data.groom?.nickname || data.groom?.name, data.bride?.nickname || data.bride?.name]
            .filter(Boolean)
            .join(" & ") || "Pasangan Bahagia",
        photo: data.groom?.photoUrl || data.bride?.photoUrl,
        wishes: item.wishes.map((wish) => ({
          ...wish,
          createdAt: wish.createdAt.toISOString(),
        })),
        wishCount: item._count.wishes,
      };
    });

  if (visible.length === 0) return null;

  const latestWishes = visible
    .flatMap((invitation) =>
      invitation.wishes.map((wish) => ({
        ...wish,
        couple: invitation.couple,
        slug: invitation.slug,
      })),
    )
    .slice(0, 6);

  return (
    <section id="komunitas" className="scroll-mt-20 bg-gradient-to-b from-[#fbf8f7] to-white py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-widest text-pink-600">
            Komunitas Meduta
          </p>
          <h2 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl lg:text-4xl">
            Undangan Nyata, Cerita Nyata
          </h2>
          <p className="mt-4 text-zinc-600">
            Lihat undangan yang sudah dibagikan pasangan dan ucapan hangat dari tamu mereka - tampil langsung dari data komunitas Meduta.
          </p>
        </div>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((item) => (
            <article
              key={item.id}
              className="group relative overflow-hidden rounded-3xl border border-zinc-200/80 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:border-pink-200 hover:shadow-xl hover:shadow-pink-950/5"
            >
              <div className="flex items-center gap-4 p-5">
                <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl bg-pink-50">
                  {item.photo ? (
                    <img
                      src={item.photo}
                      alt={item.couple}
                      className="h-full w-full object-cover"
                      loading="lazy"
                    />
                  ) : (
                    <span className="flex h-full w-full items-center justify-center text-pink-500">
                      <Heart className="h-6 w-6" />
                    </span>
                  )}
                  <span className="absolute bottom-1.5 left-1.5 rounded-full bg-white/90 px-2 py-0.5 text-[9px] font-semibold text-pink-600 shadow-sm">
                    LIVE
                  </span>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-zinc-900">{item.couple}</p>
                  <p className="mt-0.5 truncate text-xs text-zinc-500">
                    {item.templateName}
                    {item.eventDate ? ` • ${item.eventDate}` : ""}
                  </p>
                  {item.wishCount > 0 ? (
                    <p className="mt-1 inline-flex items-center gap-1 text-[11px] text-pink-600">
                      <MessageCircle className="h-3 w-3" />
                      {item.wishCount} ucapan tamu
                    </p>
                  ) : null}
                </div>
              </div>

              <div className="border-t border-zinc-100 px-5 pt-4 pb-5">
                <p className="line-clamp-1 text-xs font-medium text-zinc-700">{item.eventName}</p>
                {item.wishes.length > 0 ? (
                  <div className="mt-3 space-y-3">
                    {item.wishes.map((wish) => (
                      <div key={wish.id} className="rounded-2xl bg-[#fbf8f7] px-3 py-2.5">
                        <p className="text-[11px] font-semibold text-pink-600">{wish.guestName}</p>
                        <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-zinc-600">
                          “{wish.message}”
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="mt-3 flex items-center gap-2 rounded-2xl bg-pink-50/70 px-3 py-3 text-xs text-zinc-500">
                    <Heart className="h-4 w-4 shrink-0 text-pink-500" />
                    Menunggu ucapan pertama dari tamu.
                  </div>
                )}

                <Link
                  href={`/u/${item.slug}`}
                  className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-pink-600 transition hover:text-pink-700"
                >
                  Lihat undangan
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </article>
          ))}
        </div>

        {latestWishes.length > 0 ? (
          <div className="mt-10 rounded-3xl border border-pink-100 bg-white p-6 shadow-sm sm:p-8">
            <div className="flex items-center justify-center gap-2 text-center">
              <MessageCircle className="h-5 w-5 text-pink-600" />
              <h3 className="text-lg font-bold text-zinc-900 sm:text-xl">Ucapan Terbaru dari Tamu</h3>
            </div>
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {latestWishes.map((wish) => (
                <figure
                  key={wish.id}
                  className="rounded-2xl border border-zinc-100 bg-[#fbf8f7] p-4 transition hover:border-pink-200"
                >
                  <blockquote className="line-clamp-3 text-sm leading-relaxed text-zinc-700">
                    “{wish.message}”
                  </blockquote>
                  <figcaption className="mt-3 flex items-center justify-between gap-2 text-[11px]">
                    <span className="font-semibold text-pink-600">{wish.guestName}</span>
                    <span className="truncate text-zinc-400">
                      {formatRelative(new Date(wish.createdAt))} • {wish.couple}
                    </span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}
