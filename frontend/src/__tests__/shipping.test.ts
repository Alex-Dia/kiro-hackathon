import { describe, it, expect } from 'vitest';

function calcShipping(subtotal: number): number {
  return subtotal >= 500000 ? 0 : 30000;
}

describe('shipping fee', () => {
  it('is free when subtotal equals 500000', () => {
    expect(calcShipping(500000)).toBe(0);
  });

  it('is free when subtotal exceeds 500000', () => {
    expect(calcShipping(600000)).toBe(0);
  });

  it('is 30000 when subtotal is under 500000', () => {
    expect(calcShipping(499999)).toBe(30000);
  });

  it('is 30000 when subtotal is 0', () => {
    expect(calcShipping(0)).toBe(30000);
  });

  it('is 30000 for small order', () => {
    expect(calcShipping(190000)).toBe(30000);
  });
});
