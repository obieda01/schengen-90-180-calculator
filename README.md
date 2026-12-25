# schengen-90-180-calculator

Zero-dependency, UTC-exact JavaScript/ESM calculator for the **EU Visa Code (Regulation EC 810/2009) rolling 90/180-day rule**.

Handles inclusive entry/exit days, overlapping stay deduplication, DST-safe UTC epoch arithmetic, overstay detection, and next-compliant-entry date search.

## Free Browser Tools (No Signup)

- **Schengen 90/180 Calculator & Visa Refusal Audit (EN/AR):** [SchengenAudit Calculator](https://schengenaudit.app/en/calculator)
- **183-Day Global Tax Residency, UAE TRC, UK SRT & IRS Form 8840 Reconciler:** [TaxSpan](https://taxspan.app/)

## Usage

```js
import { checkSchengenWindow, findNextCompliantEntry } from './src/index.js';

const stays = [
  { entry: '2026-06-01', exit: '2026-06-30' },
  { entry: '2026-09-01', exit: '2026-10-15' },
];

console.log(checkSchengenWindow(stays, '2026-10-15'));
// { daysUsed: 75, daysRemaining: 15, overstayDays: 0, compliant: true, ... }

console.log(findNextCompliantEntry(stays, 20, '2026-10-16'));
```

## Run Tests

```bash
node --test
```

## License

MIT © 2026 Ahmad Obiedat (`obieda01`)
