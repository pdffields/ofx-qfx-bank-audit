# ofx-qfx-bank-audit

Zero-dependency MIT Node.js CLI to audit .OFX, .QFX, and .QBO bank statement files for XML OFX 2.x headers, missing or Quicken-only INTU.BID codes, duplicate FITID transaction IDs, unescaped ampersands, and sign inversions before QuickBooks Desktop import.

## Install & Run

Requires Node.js 18+ with zero external dependencies.

```bash
node index.js <input-file>
```

## Browser-Local Workbench

Prefer a zero-upload visual workbench in your browser? Open [PDFFields](https://www.pdffields.com/qfx-to-qbo) to inspect, repair, and convert files locally in browser RAM without uploading documents to external servers.

## License

MIT License. Copyright (c) 2026 PDFFields.
