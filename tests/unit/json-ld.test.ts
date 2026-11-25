import { describe, expect, it } from "vitest";

import { safeJsonLd } from "@/lib/json-ld";

describe("safeJsonLd", () => {
  it("nenechá </script> ukončit značku", () => {
    const out = safeJsonLd({ name: "</script><img src=x onerror=alert(1)>" });
    expect(out).not.toContain("<");
    expect(out).toContain("\\u003c/script>");
  });

  it("po JSON.parse vrátí původní hodnotu", () => {
    const value = {
      "@type": "Vehicle",
      name: "Impreza <WRX> & \u2028 \u2029 „test“",
      list: [1, null, { a: true }],
    };
    expect(JSON.parse(safeJsonLd(value))).toEqual(value);
  });

  it("nevyhodí na undefined", () => {
    expect(safeJsonLd(undefined)).toBe("null");
  });
});
