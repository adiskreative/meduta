import Image from "next/image";
import { getPaymentProviderBrand } from "@/lib/payment-providers";

export default function PaymentProviderLogo({
  provider,
  size = "md",
}: {
  provider?: string;
  size?: "sm" | "md" | "lg";
}) {
  const brand = getPaymentProviderBrand(provider);
  const sizeClass =
    size === "lg"
      ? "h-14 min-w-14 rounded-2xl px-3 text-sm"
      : size === "sm"
        ? "h-8 min-w-8 rounded-lg px-2 text-[9px]"
        : "h-11 min-w-11 rounded-xl px-2.5 text-xs";
  const imageClass =
    size === "lg"
      ? "h-14 w-14"
      : size === "sm"
        ? "h-8 w-8"
        : "h-11 w-11";

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center border border-black/5 font-bold tracking-wide ${sizeClass}`}
      style={{ backgroundColor: brand.background, color: brand.color }}
      title={brand.label}
      aria-label={brand.label}
    >
      {brand.logoUrl ? (
        <Image
          src={brand.logoUrl}
          alt={brand.label}
          width={56}
          height={56}
          className={`${imageClass} object-contain p-1`}
          unoptimized
        />
      ) : (
        brand.shortLabel
      )}
    </span>
  );
}
