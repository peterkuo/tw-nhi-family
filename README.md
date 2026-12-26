# Taiwan NHI Dependent Optimizer (`tw-nhi-family`)

An offline-ready static web app for comparing dependent attachment across family earners under Taiwan National Health Insurance (NHI / 全民健康保險) 2026 (ROC 115) salary tiers and the 3-dependent billing cap.

- **Region**: Taiwan (`TW`, Type-A region-locked regulation tool)
- **Live URL (planned)**: `https://peterkuo.github.io/tw-nhi-family/`
- **Public Directory**: `https://peterkuo.github.io/webApps/`

## Core Features

- **2026 (ROC 115) 58-tier table**: NT$29,500 to NT$313,000, 5.17% NHI premium rate, and exact per-person integer rounding for Employee/Gov (30%), Occupational Union (60%), and Employer/Self-Employed (100%).
- **Exact DP Optimizer with 3-Dependent Cap**: Respects each dependent's legal eligibility (spouse and lineal relatives only; excludes in-laws) and solves the global minimum monthly total across up to 4 earners and 10 dependents, including counter-intuitive 3-dependent cap groupings where the 4th+ dependent is free.
- **100% Local & Private**: All inputs stay in `localStorage` on your device. Shared links use anonymous `#e=...&d=...` URL fragments with no names or personal data.
- **Disclaimer**: For local estimation reference only; not formal legal or tax advice. Verify final amounts with NHIA and your insured unit.

## Page views

On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/tw-nhi-family/`. The request uses a fixed title and a random cache buster, excluding URL parameters, fragments, and user inputs.

## Updates and offline use

- Browser tabs check for updates when opened online.
- Installed home-screen apps update only via **? → Check for updates and install**.
- Press `Ctrl+S` / `⌘S` or use **? → Download offline HTML** to save a standalone fixed offline file (`offline.html`).

## Languages

Per the Type-A region-locked app policy in `webapp-kit/languages.md`, the Beta UI provides Traditional Chinese (`zh-TW`) and English (`en`), with automatic fallback to English for other locales. All 18 localized directory display names are provided in `tools/directory-names.json`.

## Development

Use Node.js 22.15+ or 24+ and Git. Run from the project root:

```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/smoke.mjs
node tools/preview.mjs
```

## Author and license

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they'll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)
