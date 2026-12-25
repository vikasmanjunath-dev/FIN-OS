# Inline script inventory (T-505, 2026-12-25)

What would break if `unsafe-inline` were removed from `script-src`. Pages only: handlers that JavaScript writes into the page at run time are not counted.
218 files; 473 inline `<script>` blocks; 670 inline `on*=` handlers. Cloud-only files skipped: 0.

Order of work: move the shared theme snippet to one file, then pages with 0 handlers (scripts only), then the rest.

| File | Inline scripts | Inline handlers |
|---|---|---|
| `html/trading-brain.html` | 3 | 68 |
| `html/settings.html` | 6 | 60 |
| `html/hedgefund.html` | 2 | 32 |
| `html/ca-advisor.html` | 4 | 23 |
| `html/trader-roadmap.html` | 3 | 22 |
| `html/financial-hub.html` | 3 | 22 |
| `html/stock-platform.html` | 3 | 17 |
| `html/simulator-landing.html` | 8 | 11 |
| `html/learn-indicators.html` | 5 | 14 |
| `html/couple-finance.html` | 4 | 13 |
| `html/mindset-sim.html` | 3 | 13 |
| `html/fear-roadmap.html` | 3 | 13 |
| `html/document-ai.html` | 3 | 13 |
| `html/learn-metrics.html` | 5 | 9 |
| `html/market-intel.html` | 3 | 11 |
| `html/investor-mindset.html` | 3 | 11 |
| `html/tax.html` | 5 | 8 |
| `html/traditional-roadmap.html` | 3 | 10 |
| `html/roadmap.html` | 3 | 10 |
| `html/options-intelligence.html` | 3 | 10 |
| `html/learn-fundamental.html` | 5 | 7 |
| `html/trading-coach.html` | 3 | 9 |
| `html/life-wealth.html` | 3 | 9 |
| `html/learn-technical.html` | 5 | 6 |
| `html/real-estate.html` | 3 | 8 |
| `html/track-finances.html` | 6 | 4 |
| `html/home.html` | 6 | 4 |
| `html/diagnostics.html` | 5 | 5 |
| `html/net-worth.html` | 4 | 6 |
| `html/insurance-hub.html` | 4 | 6 |
| `html/portfolio.html` | 3 | 7 |
| `html/mf-intelligence.html` | 3 | 7 |
| `html/life-goals-planner.html` | 2 | 8 |
| `html/markets.html` | 1 | 8 |
| `html/salary-optimizer.html` | 4 | 4 |
| `html/retirement-planner.html` | 3 | 5 |
| `html/money-ai.html` | 3 | 5 |
| `html/fd-tracker.html` | 3 | 5 |
| `html/clarity.html` | 1 | 7 |
| `html/investor-profile.html` | 4 | 3 |
| `html/gold-tracker.html` | 4 | 3 |
| `html/financial-calendar.html` | 4 | 3 |
| `html/epf-tracker.html` | 4 | 3 |
| `html/budget-forecast.html` | 4 | 3 |
| `html/ppf-tracker.html` | 3 | 4 |
| `html/portfolio-rebalancer.html` | 3 | 4 |
| `html/passive-income.html` | 3 | 4 |
| `html/nps-tracker.html` | 3 | 4 |
| `html/itr-summary.html` | 3 | 4 |
| `html/goal-optimizer.html` | 3 | 4 |
| `html/learn-analysis.html` | 4 | 2 |
| `html/know-your-finances.html` | 4 | 2 |
| `html/windfall.html` | 3 | 3 |
| `html/tax-harvest.html` | 3 | 3 |
| `html/sip-stepup.html` | 3 | 3 |
| `html/life-cover.html` | 3 | 3 |
| `html/home-loan.html` | 3 | 3 |
| `html/financial-report.html` | 3 | 3 |
| `html/emergency-fund.html` | 3 | 3 |
| `html/crypto-tracker.html` | 3 | 3 |
| `html/credit-score.html` | 3 | 3 |
| `calculators/investment & wealth/sip-optimizer.html` | 2 | 4 |
| `html/trading-simulator.html` | 4 | 1 |
| `html/profile.html` | 4 | 1 |
| `html/learn-money-market.html` | 4 | 1 |
| `html/learn-mf.html` | 4 | 1 |
| `html/learn-forex.html` | 4 | 1 |
| `html/learn-fno.html` | 4 | 1 |
| `html/learn-etf.html` | 4 | 1 |
| `html/learn-equity.html` | 4 | 1 |
| `html/learn-debt.html` | 4 | 1 |
| `html/learn-crypto.html` | 4 | 1 |
| `html/learn-commodity.html` | 4 | 1 |
| `html/dashboard.html` | 4 | 1 |
| `html/simulator-guide.html` | 3 | 2 |
| `html/news.html` | 3 | 2 |
| `html/market-visualizer.html` | 3 | 2 |
| `html/learn-insurance.html` | 3 | 2 |
| `html/benchmarking.html` | 3 | 2 |
| `html/impact.html` | 2 | 3 |
| `html/system-leak.html` | 1 | 4 |
| `html/decision.html` | 1 | 4 |
| `html/timeline.html` | 3 | 1 |
| `html/subscription-tracker.html` | 3 | 1 |
| `html/scenarios.html` | 3 | 1 |
| `html/privacy.html` | 3 | 1 |
| `html/money-score.html` | 3 | 1 |
| `html/import-statement.html` | 3 | 1 |
| `html/foundations.html` | 3 | 1 |
| `html/feedback.html` | 3 | 1 |
| `html/debt-optimizer.html` | 3 | 1 |
| `html/quantedge.html` | 2 | 2 |
| `html/insurance-directory.html` | 2 | 2 |
| `html/fnodetail.html` | 2 | 2 |
| `html/financial-being.html` | 2 | 2 |
| `login.html` | 2 | 1 |
| `html/tools.html` | 2 | 1 |
| `html/terms.html` | 2 | 1 |
| `html/reels.html` | 2 | 1 |
| `html/insight-sip.html` | 2 | 1 |
| `html/insight-rbi.html` | 2 | 1 |
| `html/insight-inflation.html` | 2 | 1 |
| `html/insight-emi.html` | 2 | 1 |
| `html/insight-debt.html` | 2 | 1 |
| `html/equitydetail.html` | 2 | 1 |
| `html/tracker.html` | 1 | 2 |
| `html/start.html` | 1 | 2 |
| `html/principles.html` | 1 | 2 |
| `html/impact-detail.html` | 1 | 2 |
| `html/finance101.html` | 1 | 2 |
| `html/dna.html` | 1 | 2 |
| `html/calculators.html` | 1 | 2 |
| `calculators/trading & markets/futurespl.html` | 1 | 2 |
| `calculators/trading & markets/brokerage.html` | 1 | 2 |
| `html/train-mindset.html` | 2 | 0 |
| `html/simulator.html` | 2 | 0 |
| `html/roadmaps.html` | 2 | 0 |
| `html/onboarding.html` | 2 | 0 |
| `html/not-money.html` | 2 | 0 |
| `html/mindset-sim-hub.html` | 2 | 0 |
| `html/chat.html` | 2 | 0 |
| `calculators/tax & salary/inhand.html` | 2 | 0 |
| `calculators/retirement & life planning/retirement.html` | 2 | 0 |
| `calculators/loans, debt & emi/home.html` | 2 | 0 |
| `calculators/loans, debt & emi/debtsnow.html` | 2 | 0 |
| `calculators/investment & wealth/stepup.html` | 2 | 0 |
| `calculators/investment & wealth/rebalancing.html` | 2 | 0 |
| `calculators/investment & wealth/goalbased.html` | 2 | 0 |
| `calculators/financial health/networth.html` | 2 | 0 |
| `calculators/financial health/lifestyle.html` | 2 | 0 |
| `calculators/financial health/emergencyfund.html` | 2 | 0 |
| `calculators/desi reality check/buyhouse.html` | 2 | 0 |
| `calculators/banking & fixed income/ppf.html` | 2 | 0 |
| `calculators/banking & fixed income/nps.html` | 2 | 0 |
| `calculators/banking & fixed income/epf.html` | 2 | 0 |
| `index.html` | 1 | 1 |
| `html/moneydetail.html` | 1 | 1 |
| `html/mfdetail.html` | 1 | 1 |
| `html/forexdetail.html` | 1 | 1 |
| `html/etfdetail.html` | 1 | 1 |
| `html/debtdetail.html` | 1 | 1 |
| `html/cryptodetail.html` | 1 | 1 |
| `html/commoditydetail.html` | 1 | 1 |
| `html/download.html` | 1 | 0 |
| `calculators/trading & markets/volatility.html` | 1 | 0 |
| `calculators/trading & markets/riskper.html` | 1 | 0 |
| `calculators/trading & markets/positionsize.html` | 1 | 0 |
| `calculators/trading & markets/options.html` | 1 | 0 |
| `calculators/trading & markets/margin.html` | 1 | 0 |
| `calculators/trading & markets/breakeven.html` | 1 | 0 |
| `calculators/tax & salary/shortlong.html` | 1 | 0 |
| `calculators/tax & salary/professional.html` | 1 | 0 |
| `calculators/tax & salary/oldnew.html` | 1 | 0 |
| `calculators/tax & salary/offercompare.html` | 1 | 0 |
| `calculators/tax & salary/leave.html` | 1 | 0 |
| `calculators/tax & salary/income.html` | 1 | 0 |
| `calculators/tax & salary/hra.html` | 1 | 0 |
| `calculators/tax & salary/gratuity.html` | 1 | 0 |
| `calculators/tax & salary/captalgains.html` | 1 | 0 |
| `calculators/tax & salary/80c.html` | 1 | 0 |
| `calculators/retirement & life planning/postretirement.html` | 1 | 0 |
| `calculators/retirement & life planning/pensiongap.html` | 1 | 0 |
| `calculators/retirement & life planning/longevity.html` | 1 | 0 |
| `calculators/retirement & life planning/lifeexpentancy.html` | 1 | 0 |
| `calculators/retirement & life planning/healthcare.html` | 1 | 0 |
| `calculators/retirement & life planning/annuity.html` | 1 | 0 |
| `calculators/loans, debt & emi/prepayinvest.html` | 1 | 0 |
| `calculators/loans, debt & emi/personal.html` | 1 | 0 |
| `calculators/loans, debt & emi/loantenure.html` | 1 | 0 |
| `calculators/loans, debt & emi/loaneligibility.html` | 1 | 0 |
| `calculators/loans, debt & emi/interest.html` | 1 | 0 |
| `calculators/loans, debt & emi/emiprepay.html` | 1 | 0 |
| `calculators/loans, debt & emi/emi.html` | 1 | 0 |
| `calculators/loans, debt & emi/education.html` | 1 | 0 |
| `calculators/loans, debt & emi/creditcard.html` | 1 | 0 |
| `calculators/loans, debt & emi/car.html` | 1 | 0 |
| `calculators/investment & wealth/xirr.html` | 1 | 0 |
| `calculators/investment & wealth/taxadj.html` | 1 | 0 |
| `calculators/investment & wealth/swp.html` | 1 | 0 |
| `calculators/investment & wealth/sip.html` | 1 | 0 |
| `calculators/investment & wealth/rollingreturns.html` | 1 | 0 |
| `calculators/investment & wealth/portfolio.html` | 1 | 0 |
| `calculators/investment & wealth/mutualfunds.html` | 1 | 0 |
| `calculators/investment & wealth/lupsum.html` | 1 | 0 |
| `calculators/investment & wealth/etf.html` | 1 | 0 |
| `calculators/investment & wealth/dividend.html` | 1 | 0 |
| `calculators/investment & wealth/cagr.html` | 1 | 0 |
| `calculators/investment & wealth/assetalloc.html` | 1 | 0 |
| `calculators/financial health/savings.html` | 1 | 0 |
| `calculators/financial health/insurancecoverage.html` | 1 | 0 |
| `calculators/financial health/expenseratio.html` | 1 | 0 |
| `calculators/desi reality check/shaadicost.html` | 1 | 0 |
| `calculators/desi reality check/parental.html` | 1 | 0 |
| `calculators/desi reality check/middleclass.html` | 1 | 0 |
| `calculators/desi reality check/logkyakahenge.html` | 1 | 0 |
| `calculators/desi reality check/lifestyle.html` | 1 | 0 |
| `calculators/desi reality check/govvspvt.html` | 1 | 0 |
| `calculators/desi reality check/emidiease.html` | 1 | 0 |
| `calculators/desi reality check/creditaddiction.html` | 1 | 0 |
| `calculators/desi reality check/childedu.html` | 1 | 0 |
| `calculators/core-thinking/wealth-vs-income-gap.html` | 1 | 0 |
| `calculators/core-thinking/time-value-of-money.html` | 1 | 0 |
| `calculators/core-thinking/risk-vs-reward.html` | 1 | 0 |
| `calculators/core-thinking/real-rate-of-return.html` | 1 | 0 |
| `calculators/core-thinking/purchasing-power-loss.html` | 1 | 0 |
| `calculators/core-thinking/opportunity-cost.html` | 1 | 0 |
| `calculators/core-thinking/money-behavior-analyzer.html` | 1 | 0 |
| `calculators/core-thinking/inflation-impact.html` | 1 | 0 |
| `calculators/core-thinking/financial-age-calculator.html` | 1 | 0 |
| `calculators/core-thinking/compounding-visualizer.html` | 1 | 0 |
| `calculators/banking & fixed income/ssy.html` | 1 | 0 |
| `calculators/banking & fixed income/scss.html` | 1 | 0 |
| `calculators/banking & fixed income/savingsinvestment.html` | 1 | 0 |
| `calculators/banking & fixed income/rd.html` | 1 | 0 |
| `calculators/banking & fixed income/postoffice.html` | 1 | 0 |
| `calculators/banking & fixed income/fd.html` | 1 | 0 |
| `calculators/banking & fixed income/bond.html` | 1 | 0 |
| `404.html` | 1 | 0 |
