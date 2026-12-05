import { describe, it, expect } from 'vitest';
import { validatePhone, validateEmail } from '../utils';

describe('phone validation', () => {
  it('accepts 10-digit number starting with 0', () => {
    expect(validatePhone('0901234567')).toBe(true);
  });

  it('rejects 9-digit number', () => {
    expect(validatePhone('090123456')).toBe(false);
  });

  it('rejects number not starting with 0', () => {
    expect(validatePhone('1901234567')).toBe(false);
  });

  it('rejects number with non-digits', () => {
    expect(validatePhone('090123456a')).toBe(false);
  });
});

describe('email validation', () => {
  it('accepts valid email', () => {
    expect(validateEmail('user@domain.com')).toBe(true);
  });

  it('rejects email without @', () => {
    expect(validateEmail('userdomain.com')).toBe(false);
  });

  it('rejects email without domain', () => {
    expect(validateEmail('user@')).toBe(false);
  });
});
