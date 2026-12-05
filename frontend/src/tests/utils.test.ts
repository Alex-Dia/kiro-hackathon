import { describe, it, expect } from 'vitest'
import { formatVND } from '../utils'

describe('formatVND', () => {
  it('formats 190000 as 190.000 ₫', () => {
    expect(formatVND(190_000)).toBe('190.000 ₫')
  })

  it('formats 0 as 0 ₫', () => {
    expect(formatVND(0)).toMatch('₫')
  })

  it('formats 1000000', () => {
    expect(formatVND(1_000_000)).toBe('1.000.000 ₫')
  })

  it('formats 30000', () => {
    expect(formatVND(30_000)).toBe('30.000 ₫')
  })
})
