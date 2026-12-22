import assert from 'node:assert/strict';
import test from 'node:test';
import { auditOfxQfx } from './index.js';

test('flags XML OFX 2.x, missing INTU.BID, duplicate FITID, and unescaped ampersand', () => {
  const sample = `<?xml version="1.0"?><OFX><BANKMSGSRSV1><STMTTRN><FITID>TX1</FITID><TRNAMT>-42.50</TRNAMT><NAME>AT&T WIRELESS</NAME></STMTTRN><STMTTRN><FITID>TX1</FITID><TRNAMT>100.00</TRNAMT></STMTTRN></BANKMSGSRSV1></OFX>`;
  const r = auditOfxQfx(sample);
  assert.equal(r.ok, false);
  assert.equal(r.format, 'OFX_2_XML');
  assert.equal(r.duplicateFitidCount, 1);
  assert.equal(r.unescapedAmpersands, 1);
  assert.ok(r.issues.includes('MISSING_INTU_BID'));
});

test('passes clean OFX 1.02 SGML with INTU.BID and unique FITIDs', () => {
  const clean = `OFXHEADER:100\n<OFX><SONRS><INTU.BID>2430</INTU.BID></SONRS><CREDITCARDMSGSRSV1><CCSTMTRS><STMTTRN><FITID>A1</FITID><TRNAMT>-12.00</TRNAMT><NAME>R &amp; D SUPPLY</NAME></STMTTRN></CCSTMTRS></CREDITCARDMSGSRSV1></OFX>`;
  const r = auditOfxQfx(clean);
  assert.equal(r.ok, true);
  assert.equal(r.accountKind, 'CREDITCARD');
  assert.equal(r.intuBid, '2430');
});
