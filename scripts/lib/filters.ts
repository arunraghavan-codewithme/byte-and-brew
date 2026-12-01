// Hard rules (no AI) that block shopping and coupon posts. Real business news
// like "Nvidia signs deal with OpenAI" still passes, because a bare "deal" is allowed.

const SHOPPING_TITLE_PATTERNS: RegExp[] = [
    /\bpromo(tion(al)?)?\s+codes?\b/i,
    /\bcoupons?\b/i,
    /\bdiscount\s+codes?\b/i,
    /\bvouchers?\b/i,
    /\b\d{1,3}\s?%\s+off\b/i,
    /\bbest\b.*\bdeals\b/i,
    /\bdeals?\s+(on|for|of\s+the\s+(day|week)|to\s+grab|you\s+can)\b/i,
    /\b(black\s+friday|cyber\s+monday|prime\s+day|boxing\s+day)\b/i,
    /\bgift\s+(guide|ideas)\b/i,
    /\b(buying\s+guide|where\s+to\s+buy)\b/i,
  ]
  
  // Website sections that are only shopping pages
  const SHOPPING_PATH = /(^|\/)(coupons?|coupon-codes?|promo-codes?|deals?|shopping|gift-guides?)(\/|$)/i
  
  export function isShoppingPost(title: string, url: string): boolean {
    if (SHOPPING_TITLE_PATTERNS.some((pattern) => pattern.test(title))) return true
    try {
      return SHOPPING_PATH.test(new URL(url).pathname)
    } catch {
      return false
    }
  }