export type InvitationData = {
  coupleOrder?: "groom-first" | "bride-first";
  eventName?: string;
  eventDate?: string;
  eventTime?: string;
  eventTimeZone?: "WIB" | "WITA" | "WIT";
  location?: string;
  locationMap?: string;
  customMessage?: string;
  /** Nama/keluarga yang mengundang (ditampilkan di penutup undangan). Opsional. */
  invitedBy?: string;
  /** Kutipan/quote di undangan — dapat diganti sesuai kepercayaan pasangan.
   *  Urutan prioritas: user → admin (data contoh template) → bawaan template. */
  quoteTitle?: string;
  quoteText?: string;
  quoteSource?: string;
  /** Sembunyikan seluruh bagian kutipan (pasangan tak ingin menampilkan ayat/quote). */
  quoteHidden?: boolean;
  groom?: {
    name?: string;
    nickname?: string;
    childOf?: string;
    parentName?: string;
    photoUrl?: string;
  };
  bride?: {
    name?: string;
    nickname?: string;
    childOf?: string;
    parentName?: string;
    photoUrl?: string;
  };
  story?: Array<{
    id: string;
    date?: string;
    title?: string;
    description?: string;
  }>;
  events?: Array<{
    id: string;
    title?: string;
    date?: string;
    time?: string;
    location?: string;
    locationMap?: string;
  }>;
  gallery?: Array<{ id: string; url: string; caption?: string }>;
  videos?: Array<{ id: string; url: string; title?: string }>;
  slides?: Array<{ id: string; url: string }>;
  musicUrl?: string;
  /** Background kustom pilihan user — meng-override background template. */
  backgroundUrl?: string;
  /** Foto khusus halaman "Buka Undangan" — pilihan user/admin. */
  gatePhotoUrl?: string;
  gifts?: Array<{
    id: string;
    provider: string;
    providerLogo?: string;
    name: string;
    accountNumber: string;
    holderName: string;
  }>;
};

export function getEventName(data: unknown): string | undefined {
  if (
    data &&
    typeof data === "object" &&
    "eventName" in data &&
    typeof (data as Record<string, unknown>).eventName === "string"
  ) {
    return (data as Record<string, unknown>).eventName as string;
  }
  return undefined;
}