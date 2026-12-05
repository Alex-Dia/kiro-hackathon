import { describe, it, expect } from 'vitest'
import { formatMoney } from '../src/format'

describe('formatMoney', () => {
  it('formats zero', () => {
    expect(formatMoney(0)).toBe('0 ₫')
  })

  it('formats thousands', () => {
    const result = formatMoney(190000)
    expect(result).toContain('₫')
    expect(result).toContain('190')
  })

  it('formats millions', () => {
    const result = formatMoney(14900000)
    expect(result).toContain('₫')
    expect(result).toContain('14')
  })
})
