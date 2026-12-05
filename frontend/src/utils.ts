/** Format VND: 190000 → "190.000 ₫" */
export function formatVND(amount: number): string {
  return amount.toLocaleString('vi-VN').replace(/,/g, '.') + ' ₫'
}

export const GRADE_LABELS: Record<string, string> = {
  A: 'Like new',
  B: 'Light wear',
  C: 'Visible wear',
  Parts: 'For parts',
}

export const GRADE_COLORS: Record<string, string> = {
  A: '#06D6A0',
  B: '#FFC145',
  C: '#F78C6B',
  Parts: '#EF476F',
}

export const GRADE_TEXT_COLORS: Record<string, string> = {
  A: '#073B4C',
  B: '#073B4C',
  C: '#073B4C',
  Parts: '#fff',
}

export const CATEGORIES = ['Laptop', 'Phone', 'Tablet', 'Accessory']
export const GRADES = ['A', 'B', 'C', 'Parts']
