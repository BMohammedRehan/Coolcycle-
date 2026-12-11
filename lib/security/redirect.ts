const INTERNAL_BASE_URL = "https://coolcycle.invalid";

export function safeInternalPath(
  value: string | null | undefined,
  fallback = "/account",
) {
  if (
    !value ||
    !value.startsWith("/") ||
    value.startsWith("//") ||
    value.includes("\\")
  ) {
    return fallback;
  }

  try {
    const target = new URL(value, INTERNAL_BASE_URL);
    return target.origin === INTERNAL_BASE_URL
      ? `${target.pathname}${target.search}${target.hash}`
      : fallback;
  } catch {
    return fallback;
  }
}
