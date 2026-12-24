/**
 * Značka pro měření návštěvnosti — vlastní Umami na `analytika.samecdigital.com`.
 *
 * ‼️ Umami nepoužívá cookies ani úložiště prohlížeče a IP adresu neukládá, proto
 *   běží u každého návštěvníka bez souhlasu. Značka NESMÍ sahat do cookies ani
 *   localStorage. Kdyby začala, musí se přesunout za souhlas (jako GA4 v
 *   `app/(components)/Analytics.tsx`) a změnit zásady — hlídá to
 *   tests/unit/mereni.test.ts. GA4 zůstává za souhlasem beze změny.
 *
 * ‼️ Musí být v CSP (`script-src` i `connect-src` na `https://analytika.samecdigital.com`),
 *   jinak prohlížeč skript tiše zahodí. CSP posílá Hostinger na serveru, není v repu.
 *
 * ‼️ Umami zahazuje headless prohlížeče (odpoví `{"beep":"boop"}`), takže se
 *   zápis neověří Playwrightem — jen ručním `POST /api/send` s běžnou
 *   hlavičkou UA. Skutečný zápis poznáš podle odpovědi s `{"cache": "…"}`.
 *
 * Text značky je tady, a ne přímo v layoutu, aby na něj dosáhly testy.
 */

export const UMAMI_SKRIPT = "https://analytika.samecdigital.com/script.js";

/** Není tajné — v HTML je stejně vidět a slouží jen k rozlišení webu. */
export const UMAMI_WEB_ID = "2bd26e5b-8043-4162-9b3f-0474752aa30e";

/** Měří se jen na ostré doméně — lokální vývoj a preview do statistik nepatří. */
export const UMAMI_DOMENY = "czechsubaruclub.cz,www.czechsubaruclub.cz";

/**
 * Načítá se až po `load`, ať nesoutěží o pásmo s obsahem stránky.
 * `exclude-search` / `exclude-hash`: do statistik nepatří nic za `?` ani `#`.
 */
export const UMAMI_ZNACKA = [
  'addEventListener("load",function(){',
  'var s=document.createElement("script");',
  "s.defer=true;",
  `s.src="${UMAMI_SKRIPT}";`,
  `s.dataset.websiteId="${UMAMI_WEB_ID}";`,
  `s.dataset.domains="${UMAMI_DOMENY}";`,
  's.dataset.excludeSearch="true";',
  's.dataset.excludeHash="true";',
  "document.head.appendChild(s)})",
].join("");
