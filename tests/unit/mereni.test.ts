/**
 * Vlastní Umami běží u každého návštěvníka bez lišty, protože nic neukládá do prohlížeče.
 * Test hlídá obě strany té úvahy: značka opravdu nesahá do cookies ani úložiště
 * (GA4 zůstává za souhlasem) a zásady o měření říkají pravdu.
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

import {
  UMAMI_DOMENY,
  UMAMI_SKRIPT,
  UMAMI_WEB_ID,
  UMAMI_ZNACKA,
} from "@/lib/mereni";

const root = fileURLToPath(new URL("../../", import.meta.url));
const read = (rel: string) => readFileSync(root + rel, "utf8");

describe("měření Umami — běží bez souhlasu, proto nesmí nic ukládat", () => {
  it("značka nesahá do cookies ani do úložiště prohlížeče", () => {
    expect(UMAMI_ZNACKA).not.toMatch(
      /cookie|localStorage|sessionStorage|indexedDB/i,
    );
  });

  it("míří na vlastní sběrač a na web czechsubaruclub.cz", () => {
    expect(UMAMI_SKRIPT).toBe("https://analytika.samecdigital.com/script.js");
    expect(UMAMI_WEB_ID).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/,
    );
    expect(UMAMI_ZNACKA).toContain(UMAMI_WEB_ID);
    const domeny = UMAMI_DOMENY.split(",");
    expect(domeny).toContain("czechsubaruclub.cz");
    expect(domeny).toContain("www.czechsubaruclub.cz");
    expect(domeny.every((d) => d.endsWith("czechsubaruclub.cz"))).toBe(true);
  });

  it("do statistik nejde nic za ? ani #", () => {
    expect(UMAMI_ZNACKA).toContain('s.dataset.excludeSearch="true"');
    expect(UMAMI_ZNACKA).toContain('s.dataset.excludeHash="true"');
  });

  it("značka je v layoutu bez podmínky na souhlas", () => {
    const layout = read("app/layout.tsx");
    expect(layout).toContain("dangerouslySetInnerHTML={{ __html: UMAMI_ZNACKA }}");
  });

  it("GA4 zůstává za souhlasem a Umami do Analytics.tsx nepatří", () => {
    const analytics = read("app/(components)/Analytics.tsx");
    expect(analytics).toContain("hasConsent()");
    expect(analytics).not.toMatch(/umami|analytika\.samecdigital\.com/i);
  });
});

describe("zásady o měření říkají pravdu", () => {
  const soukromi = read("app/soukromi/page.tsx");
  const cookies = read("app/cookies/page.tsx");

  it("zásady uvádějí Umami, oprávněný zájem, 26 měsíců a námitku", () => {
    expect(soukromi).toContain("Umami");
    expect(soukromi).toContain("analytika.samecdigital.com");
    expect(soukromi).toContain("oprávněný zájem");
    expect(soukromi).toContain("26 měsíců");
    expect(soukromi).toContain("námitku");
  });

  it("zásady už netvrdí hosting na Vercelu, databázi Supabase ani Wikimedia CDN", () => {
    expect(soukromi).not.toMatch(/Vercel|Supabase|\(CDN\)/);
  });

  it("stránka cookies vysvětluje měření bez cookies", () => {
    expect(cookies).toContain("Umami");
    expect(cookies).toContain("bez cookies");
    expect(cookies).toContain("26 měsíců");
  });
});
