#!/usr/bin/env node
import fs from 'node:fs';

export function auditOfxQfx(raw) {
  const text = String(raw || '');
  const isXml = /<\?xml|\bOFXHEADER="2/i.test(text);
  const intuBidMatch = text.match(/<INTU\.BID>([^<\r\n]+)/i);
  const intuBid = intuBidMatch ? intuBidMatch[1].trim() : null;
  const acctTypeMatch = text.match(/<ACCTTYPE>([^<\r\n]+)/i);
  const isCreditCard = /<CCSTMTRS>/i.test(text) || /<CREDITCARDMSGSRSV1>/i.test(text);
  const fitids = [...text.matchAll(/<FITID>([^<\r\n]+)/gi)].map((m) => m[1].trim());
  const seen = new Set();
  const duplicateFitids = [];
  for (const id of fitids) {
    if (seen.has(id)) duplicateFitids.push(id);
    else seen.add(id);
  }
  const unescapedAmpersands = (text.match(/&(?!(?:amp|lt|gt|quot|apos|#\d+|#x[0-9a-f]+);)/gi) || []).length;
  const trnAmts = [...text.matchAll(/<TRNAMT>([^<\r\n]+)/gi)].map((m) => Number.parseFloat(m[1].trim())).filter(Number.isFinite);
  const positiveCount = trnAmts.filter((n) => n > 0).length;
  const negativeCount = trnAmts.filter((n) => n < 0).length;
  const issues = [];
  if (isXml) issues.push('XML_OFX2_HEADER');
  if (!intuBid) issues.push('MISSING_INTU_BID');
  if (duplicateFitids.length > 0) issues.push('DUPLICATE_FITID');
  if (unescapedAmpersands > 0) issues.push('UNESCAPED_AMPERSAND');
  if (fitids.length === 0) issues.push('NO_TRANSACTIONS');
  return {
    format: isXml ? 'OFX_2_XML' : 'OFX_1_SGML',
    accountKind: isCreditCard ? 'CREDITCARD' : (acctTypeMatch ? acctTypeMatch[1].trim().toUpperCase() : 'CHECKING'),
    intuBid,
    transactionCount: trnAmts.length,
    duplicateFitidCount: duplicateFitids.length,
    unescapedAmpersands,
    positiveCount,
    negativeCount,
    issues,
    ok: issues.length === 0
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const file = process.argv[2];
  if (!file || file === '-h' || file === '--help') {
    console.log('Usage: ofx-qfx-bank-audit <statement.qfx|statement.ofx|statement.qbo>');
    console.log('Browser-local converter and repair workbench: https://www.pdffields.com/qfx-to-qbo');
    process.exit(0);
  }
  const report = auditOfxQfx(fs.readFileSync(file, 'utf8'));
  console.log(JSON.stringify(report, null, 2));
  process.exit(report.ok ? 0 : 1);
}
