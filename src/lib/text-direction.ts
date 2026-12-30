export function getTextDirection(
  value: string
): "ltr" | "rtl" {
  const text = value.trim();
  if (!text) return "ltr";

  const rtlCharacters = text.match(/[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/g);
  const latinCharacters = text.match(/[A-Za-z]/g);

  if (!rtlCharacters) return "ltr";
  if (!latinCharacters) return "rtl";
  return rtlCharacters.length >= latinCharacters.length ? "rtl" : "ltr";
}
