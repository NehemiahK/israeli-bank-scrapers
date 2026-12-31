/**
 * Max billing date — `paymentDate` is the day a purchase is debited, so it must
 * reach `processedDate` while `date` stays the purchase day. Rows are synthetic.
 */

import { parseAutoDate } from '../../../../../Scrapers/Pipeline/Mediator/Scrape/Coercion/Coercion.js';
import autoMapTransaction from '../../../../../Scrapers/Pipeline/Mediator/Scrape/TxnMapper/TxnMapper.js';
import type { ITransaction } from '../../../../../Transactions.js';

const PURCHASE = '2026-10-08T00:00:00';
const DEBIT = '2026-11-02T00:00:00';
const MAX_ROW = { purchaseDate: PURCHASE, actualPaymentAmount: 10, merchantName: 'SYNTHETIC' };

/** A row with no debit day, and one with .NET's empty date. */
const NO_DEBIT_DAY: readonly Readonly<Record<string, string>>[] = [
  {},
  { paymentDate: '0001-01-01T00:00:00' },
];

/**
 * Map one Max-shaped row, failing the test when the mapper rejects it.
 * @param extra - Fields added to the base row.
 * @returns The mapped transaction.
 */
function mapped(extra: Readonly<Record<string, string>>): ITransaction {
  const txn = autoMapTransaction({ ...MAX_ROW, ...extra }, true);
  if (txn === false) throw new TypeError('row was rejected by the mapper');
  return txn;
}

describe('Max billing date', () => {
  it('keeps the purchase day and the debit day apart', () => {
    const txn = mapped({ paymentDate: DEBIT });
    const purchaseDay = parseAutoDate(PURCHASE);
    const debitDay = parseAutoDate(DEBIT);
    expect(txn.date).toBe(purchaseDay);
    expect(txn.processedDate).toBe(debitDay);
  });

  it.each(NO_DEBIT_DAY)('falls back to the purchase day without a usable debit day: %j', extra => {
    const txn = mapped(extra);
    expect(txn.processedDate).toBe(txn.date);
  });

  it("does not displace another bank's own billing date", () => {
    const txn = mapped({ paymentDate: PURCHASE, debCrdDate: DEBIT });
    const debitDay = parseAutoDate(DEBIT);
    expect(txn.processedDate).toBe(debitDay);
  });
});
