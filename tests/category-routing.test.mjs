import { describe, expect, it } from "vitest";
import { SERVICE_CATEGORIES } from "@/data/service-categories";
import {
  SERVICE_CATEGORIES as CANONICAL_CATEGORIES,
  getCategory,
  getCategoryName,
  normalizeCategorySlug,
  SAMPLE_LOCATIONS,
} from "@/features/marketplace/constants/categories";
import { formatNaira, formatStartingPrice, parseAmount } from "@/lib/currency";

describe("service category routing", () => {
  it("gives every category a non-empty slug and a valid human-readable href", () => {
    expect(SERVICE_CATEGORIES).toHaveLength(7);
    const slugs = new Set();
    SERVICE_CATEGORIES.forEach((category) => {
      expect(category.slug).toBeTruthy();
      expect(category.slug).not.toBe("undefined");
      expect(category.href).toMatch(/^\/services\/[a-z-]+$/);
      expect(slugs.has(category.href)).toBe(false);
      slugs.add(category.href);
    });
  });

  it("resolves every category href param to a canonical category", () => {
    SERVICE_CATEGORIES.forEach((category) => {
      const raw = category.href.replace("/services/", "");
      const normalized = normalizeCategorySlug(raw);
      const canonical = getCategory(normalized);
      expect(canonical, `route /services/${raw} should resolve`).toBeTruthy();
      expect(canonical.slug).toBe(category.slug);
      expect(getCategoryName(normalized)).toBe(category.name);
    });
  });

  it("keeps canonical category slugs aligned with marketplace validation", () => {
    const expected = [
      "plumbing",
      "electrical",
      "ac-repairs",
      "painting",
      "carpentry",
      "cleaning",
      "mechanics",
    ];
    expect(CANONICAL_CATEGORIES.map((c) => c.slug)).toEqual(expected);
    expect(SERVICE_CATEGORIES.map((c) => c.slug)).toEqual(expected);
  });

  it("maps the electrical-repairs alias to the canonical electrical slug", () => {
    expect(normalizeCategorySlug("electrical-repairs")).toBe("electrical");
    expect(getCategory("electrical-repairs")).toBeNull();
    expect(getCategory(normalizeCategorySlug("electrical-repairs")).name).toBe(
      "Electrical Repairs",
    );
  });

  it("does not resolve unknown categories (so the page can show not-found)", () => {
    expect(normalizeCategorySlug("undefined")).toBe("undefined");
    expect(getCategory("not-a-trade")).toBeNull();
  });
});

describe("Nigerian localisation helpers", () => {
  it("formats naira amounts without decimal places", () => {
    expect(formatNaira(12500)).toContain("12,500");
    expect(formatNaira(12500)).toContain("₦");
    expect(formatNaira(null)).toBe("—");
  });

  it("passes through preformatted starting prices and parses amounts", () => {
    expect(formatStartingPrice("₦8,000/hr")).toBe("₦8,000/hr");
    expect(parseAmount("₦8,000/hr")).toBe(8000);
  });

  it("uses Lagos sample locations", () => {
    expect(SAMPLE_LOCATIONS.length).toBeGreaterThan(0);
    SAMPLE_LOCATIONS.forEach((location) => {
      expect(location).toMatch(/Lagos/);
    });
  });
});
