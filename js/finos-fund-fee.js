/* Fund fee cost (IDEA-018): what an expense ratio costs per year and over a horizon. A projection, never a promise. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api; else root.FinosFundFee = api;
})(typeof window !== 'undefined' ? window : globalThis, function () {
  function futureValue(lump, monthly, annualPct, years) {
    const n = years * 12, i = annualPct / 1200;
    if (i === 0) return lump + monthly * n;
    const g = Math.pow(1 + i, n);
    return lump * g + monthly * ((g - 1) / i) * (1 + i);
  }
  function cost({ value = 0, monthly = 0, ratio, returnPct, years = 10 }) {
    const ok = (x, max) => Number.isFinite(x) && x >= 0 && x <= max;
    if (!ok(value, 1e12) || !ok(monthly, 1e10) || !ok(ratio, 5) || !ok(returnPct, 30) || !ok(years, 50) || (!value && !monthly)) return null;
    const without = futureValue(value, monthly, returnPct, years);
    const withFee = futureValue(value, monthly, returnPct - ratio, years);
    return { yearly: Math.round(value * ratio / 100), without: Math.round(without), withFee: Math.round(withFee), drag: Math.round(without - withFee) };
  }
  return { cost, futureValue };
});
