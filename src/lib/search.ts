export function normalizeCatalogSearch(
  value: string | null | undefined
): string | undefined {
  const normalized = value?.normalize("NFKC").trim();
  return normalized ? normalized : undefined;
}
