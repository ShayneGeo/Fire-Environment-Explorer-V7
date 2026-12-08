# Revised V1 test results

## Passed locally

All eight Node.js regression scripts passed after revision. Existing tests for intentionally removed behavior (AUC, legacy selectable variables, daily request batching and dual-axis VPD/HDWI) were updated to reflect Brad's consolidated specification. Tests cover CSV validation, mocked FEMS retrieval and failure reporting, one-request daily planning for 21 calendar years and ten stations, hourly reference selection, historical ranges, complete station groups, weather calculations, missing observations, QA, time-zone conversion, Pearson correlation, daily threshold statistics, precipitation, wind, sidebar, and exports. All application JavaScript files (excluding the bundled third-party Plotly library) passed `node --check`.

## Not validated

- Live FEMS acceptance, completeness and performance of a 20-year, ten-station single daily request. Annual fallback is retained for eligible request failures. A continuous request includes intervening years before the analysis year if the historical reference stops earlier.
- End-to-end browser rendering, real mobile install, actual service worker behavior, live data retrieval and animated splash. Prior browser smoke test was blocked by the environment's navigation policy; this revision was validated with offline Node tests only.
- Full historical hourly downloads may be large, especially on mobile. Reference weather and NFDRS can have different valid sample counts. Hourly chart timestamps are browser-local, but UTC daily maxima and UTC request boundaries are unchanged. Repeated DST fall-back clock hours can overlap on a local-time plot.
- Combined ERC/BI/VPD/HDWI hourly CSV is optional and not implemented. Existing surface-hourly export includes both UTC and local timestamps.
- Methods appendix and integrated help are future tasks; no scientific validation against live FEMS or an authoritative reference workbook was performed.
