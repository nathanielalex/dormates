import { describe, it, expect } from "vitest";
import {
  DEFAULT_CURRENCY,
  formatCurrency,
  formatRentPeriod,
} from "@/lib/currency";

describe("DEFAULT_CURRENCY", () => {
  it("defaults to IDR", () => {
    expect(DEFAULT_CURRENCY).toBe("IDR");
  });
});

describe("formatCurrency", () => {
  it("uses DEFAULT_CURRENCY when currency is omitted or blank", () => {
    expect(formatCurrency(3000000)).toBe("IDR 3,000,000");
    expect(formatCurrency(2500000, "")).toBe("IDR 2,500,000");
    expect(formatCurrency(1500000, "   ")).toBe("IDR 1,500,000");
  });

  it("respects an explicit currency and normalizes casing/whitespace", () => {
    expect(formatCurrency(550, "USD")).toBe("USD 550");
    expect(formatCurrency(1200, " eur ")).toBe("EUR 1,200");
    expect(formatCurrency(4200000, "idr")).toBe("IDR 4,200,000");
  });

  it("formats zero and large numbers cleanly", () => {
    expect(formatCurrency(0)).toBe("IDR 0");
    expect(formatCurrency(15000000)).toBe("IDR 15,000,000");
  });
});

describe("formatRentPeriod", () => {
  it("strips trailing -ly suffixes case-insensitively", () => {
    expect(formatRentPeriod("monthly")).toBe("month");
    expect(formatRentPeriod("yearly")).toBe("year");
    expect(formatRentPeriod("WEEKLY")).toBe("WEEK");
  });

  it("preserves periods without -ly and falls back to month when blank or undefined", () => {
    expect(formatRentPeriod("month")).toBe("month");
    expect(formatRentPeriod("  month  ")).toBe("month");
    expect(formatRentPeriod(undefined)).toBe("month");
    expect(formatRentPeriod("")).toBe("month");
    expect(formatRentPeriod("   ")).toBe("month");
  });
});
