import { describe, expect, it } from "vitest";
import { getEventName } from "@/lib/invitation-data";
import { formatTime } from "@/components/templates/types";

describe("getEventName", () => {
  it("mengembalikan nama acara jika tersedia", () => {
    const result = getEventName({ eventName: "Resepsi Pernikahan" });
    expect(result).toBe("Resepsi Pernikahan");
  });

  describe("formatTime", () => {
    it("memformat jam dengan zona WIB, WITA, dan WIT", () => {
      expect(formatTime("10:30 WIB")).toBe("10:30 WIB");
      expect(formatTime("14:5 WITA")).toBe("14:05 WITA");
      expect(formatTime("9:00 WIT")).toBe("09:00 WIT");
    });

    it("tetap mendukung jam lama tanpa zona", () => {
      expect(formatTime("09:30")).toBe("09:30");
    });
  });

  it("mengembalikan undefined jika eventName bukan string", () => {
    expect(getEventName({ eventName: 123 })).toBeUndefined();
  });

  it("mengembalikan undefined untuk data kosong / null", () => {
    expect(getEventName(null)).toBeUndefined();
    expect(getEventName(undefined)).toBeUndefined();
    expect(getEventName("string")).toBeUndefined();
  });

  it("mengembalikan undefined jika eventName tidak ada", () => {
    expect(getEventName({ groom: { name: "A" } })).toBeUndefined();
  });
});
