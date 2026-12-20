# Safety & Technical Limitations — FogSafe 2.0

FogSafe 2.0 is an **experimental student hackathon prototype** designed to improve pre-trip visibility awareness. It is **not** a certified road-safety system or a replacement for official weather warnings or driver judgement.

## Honest Limitations

- **Checkpoint sampling:** Routes are evaluated at 3–7 evenly spaced coordinates. Localized fog banks in valleys, near rivers, or on bridges between checkpoints can be missed.
- **Forecast timing:** Public weather API values represent model/current snapshots and can change quickly.
- **Missing visibility values:** When Open-Meteo does not return visibility for a coordinate, FogSafe clearly reports it as `Unavailable` and relies only on remaining indicators (weather code, humidity, dew point spread, wind). Missing data is never labeled `LOW` risk.
- **Heuristic risk scoring:** FogSafe uses transparent, configurable thresholds — **not** a trained machine-learning model, camera feed, physical sensor network, or satellite imagery pipeline.
- **LOW risk does not mean guaranteed safe:** Always drive according to direct road visibility and official advisories.
- **Vehicle Display Mode:** Responsive web page meant for a passenger or parked tablet mount. It is **not** native Android Auto or Apple CarPlay integration.
- **Voice browser compatibility:** Speech recognition and continuous `"Hey Fogi"` wake-word listening depend on browser support (best in Chromium browsers on desktop/Android). Manual mic and text input remain available as fallbacks. Local voice packs for Telugu or Hindi depend on the operating system.
- **Offline mode:** The PWA caches the app shell only. Live routing and live weather require an active internet connection.
