// JSON do <script type="application/ld+json" dangerouslySetInnerHTML=...>. Samotné JSON.stringify
// nechá `</script>` v textu (název modelu, popis) ukončit skript a vložit vlastní HTML (uložené XSS).
// Znak `<` se zapíše jako < (v JSON platné, vyhledávače ho čtou stejně).
// ‼️ U-2028/2029 psát přes String.fromCharCode — Write/Edit by je v regexu převedl na skutečný znak.
const LINE_SEPARATOR = String.fromCharCode(0x2028);
const PARAGRAPH_SEPARATOR = String.fromCharCode(0x2029);

export function safeJsonLd(value: unknown): string {
  return (JSON.stringify(value) ?? "null")
    .replace(/</g, "\\u003c")
    .split(LINE_SEPARATOR)
    .join("\\u2028")
    .split(PARAGRAPH_SEPARATOR)
    .join("\\u2029");
}
