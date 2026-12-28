// Same figures the website's "Hide amounts" covers (js/finos-hide-amounts.js): rupee amounts, grouped numbers and lakh / crore shorthand.
const RUPEE = /(₹|Rs\.?|INR)\s?[-−]?\d[\d,]*(?:\.\d+)?(?:\s?(?:Lakhs?|Crores?|Cr|L|K)\b)?/g;
const GROUPED = /(^|[^\w.,])\d{1,3}(?:,\d{2,3})+(?:\.\d+)?(?:\s?(?:Lakhs?|Crores?|Cr|L|K)\b)?/g;
const SHORT = /(^|[^\w.,])\d+(?:\.\d+)?\s?(?:Lakhs?|Crores?|Cr|L)\b/g;

export function maskAmounts(text: string): string {
  return text.replace(RUPEE, '$1••••').replace(GROUPED, '$1••••').replace(SHORT, '$1••••');
}
