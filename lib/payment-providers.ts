export const PAYMENT_PROVIDERS = [
  "BCA",
  "BRI",
  "BNI",
  "Mandiri",
  "BSI",
  "CIMB Niaga",
  "BTN",
  "Danamon",
  "Permata",
  "Maybank",
  "BJB",
  "GoPay",
  "OVO",
  "DANA",
  "ShopeePay",
  "LinkAja",
  "QRIS",
] as const;

export type PaymentProvider = (typeof PAYMENT_PROVIDERS)[number];

export const PAYMENT_PROVIDER_BRANDS: Record<
  string,
  {
    label: string;
    shortLabel: string;
    background: string;
    color: string;
    logoUrl?: string;
  }
> = {
  BCA: { label: "BCA", shortLabel: "BCA", background: "#005AAB", color: "#FFFFFF" },
  BRI: {
    label: "BRI",
    shortLabel: "BRI",
    background: "#FFFFFF",
    color: "#00529C",
    logoUrl: "/payment/BBRI.JK-5df5ada2.png",
  },
  BNI: { label: "BNI", shortLabel: "BNI", background: "#F15A23", color: "#FFFFFF" },
  Mandiri: { label: "Mandiri", shortLabel: "M", background: "#003D79", color: "#FFCC00" },
  BSI: { label: "BSI", shortLabel: "BSI", background: "#00AEEF", color: "#FFFFFF" },
  "CIMB Niaga": { label: "CIMB Niaga", shortLabel: "CIMB", background: "#E62B35", color: "#FFFFFF" },
  BTN: { label: "BTN", shortLabel: "BTN", background: "#005CA9", color: "#FFFFFF" },
  Danamon: { label: "Danamon", shortLabel: "D", background: "#E21A22", color: "#FFFFFF" },
  Permata: { label: "Permata", shortLabel: "P", background: "#078043", color: "#FFFFFF" },
  Maybank: { label: "Maybank", shortLabel: "M", background: "#FFD500", color: "#111827" },
  BJB: { label: "bank bjb", shortLabel: "bjb", background: "#008F45", color: "#FFFFFF" },
  GoPay: {
    label: "GoPay",
    shortLabel: "G",
    background: "#FFFFFF",
    color: "#00AED6",
    logoUrl: "/payment/gopay-logo-square-rounded-gopay-logo-free-download-gopay-logo-free-png.webp",
  },
  OVO: { label: "OVO", shortLabel: "OVO", background: "#4C2A87", color: "#FFFFFF" },
  DANA: {
    label: "DANA",
    shortLabel: "DANA",
    background: "#FFFFFF",
    color: "#118EEA",
    logoUrl: "/payment/dana-logo-square-rounded-dana-logo-free-download-dana-logo-free-png.webp",
  },
  ShopeePay: { label: "ShopeePay", shortLabel: "SP", background: "#EE4D2D", color: "#FFFFFF" },
  LinkAja: { label: "LinkAja", shortLabel: "LA", background: "#E52D27", color: "#FFFFFF" },
  QRIS: { label: "QRIS", shortLabel: "QRIS", background: "#FFFFFF", color: "#111827" },
};

export function getPaymentProviderBrand(provider?: string) {
  if (!provider) {
    return { label: "Pembayaran", shortLabel: "P", background: "#52525B", color: "#FFFFFF" };
  }

  const normalized = provider.trim().toLowerCase();
  const matchedKey = Object.keys(PAYMENT_PROVIDER_BRANDS).find(
    (key) => key.toLowerCase() === normalized,
  );

  if (matchedKey) return PAYMENT_PROVIDER_BRANDS[matchedKey];

  return {
    label: provider,
    shortLabel: provider.slice(0, 4).toUpperCase(),
    background: "#52525B",
    color: "#FFFFFF",
  };
}

export function hasPaymentProviderLogo(provider?: string): boolean {
  return !!getPaymentProviderBrand(provider).logoUrl;
}
