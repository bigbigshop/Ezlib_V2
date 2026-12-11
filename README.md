# EzLib Docs (GitHub Pages)

Public static docs for [ezlib.ykyle.eu](https://ezlib.ykyle.eu/).

## Language & version

Top-right controls:

| Control | Default | Notes |
| --- | --- | --- |
| **Lang** | 中文 (`/`) | English = [`/en.html`](https://ezlib.ykyle.eu/en.html) |
| **Version** | **stable** | Same-page panes (`only-v200` / `only-v201` / `only-v202` / `since-v201` / `only-beta` / `only-v231`); `?v=2.3.1` is EzLib **2.3.1** beta; `?v=beta` is **2.3.0**. `?v=2.0.1` / `?v=2.0.0` archives. `?v=2.0.2` aliases to stable. |

Lang switch keeps the current Version and `#hash`. Compat paths `/2.0.1/` and `/2.0.2/` redirect into the single-page docs.

See in-page **Changelog** for what each channel changed.

## Tutorial order

Docs are written **in sequence from declare / init**: install → motors/IMU → Drivetrain → OdomSensors / TrackingWheel offsets → Chassis + EzDrive → `initialize()` → motions → reset → Dash / LiftSys. LemLib chassis setup is embedded so users need not bounce to the LemLib site for basics.

## Files

| File | Role |
| --- | --- |
| `index.html` | Chinese tutorial |
| `en.html` | English tutorial |
| `api.html` / `api-en.html` | API reference (zh / en) |
| `style.css` / `script.js` | Shared UI, version panes, bilingual quiz |
| `2.0.1/index.html` | Compat redirect → `/?v=2.0.1` |
| `2.0.2/index.html` | Compat redirect → `/` (stable) |
| `CNAME` | `ezlib.ykyle.eu` |

Do not change the in-page download zip URL when editing docs.
