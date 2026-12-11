
export function verifyQuote(
  originalText: string,
  quote: string
): boolean {
  if (!quote.trim()) {
    return false
  }

  return originalText.includes(quote)
}
