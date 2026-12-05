<<<<<<< HEAD
export function formatVND(amount: number): string {
  if (amount === 0) return '0 ₫';
  return amount.toLocaleString('vi-VN') + ' ₫';
=======
/** Format VND: 190000 → "190.000 ₫" */
export function formatVND(amount: number): string {
  return amount.toLocaleString('vi-VN').replace(/,/g, '.') + ' ₫'
>>>>>>> xuanan
}

export const GRADE_LABELS: Record<string, string> = {
  A: 'Like new',
  B: 'Light wear',
  C: 'Visible wear',
  Parts: 'For parts',
<<<<<<< HEAD
};
=======
}
>>>>>>> xuanan

export const GRADE_COLORS: Record<string, string> = {
  A: '#06D6A0',
  B: '#FFC145',
  C: '#F78C6B',
  Parts: '#EF476F',
<<<<<<< HEAD
};
=======
}
>>>>>>> xuanan

export const GRADE_TEXT_COLORS: Record<string, string> = {
  A: '#073B4C',
  B: '#073B4C',
  C: '#073B4C',
<<<<<<< HEAD
  Parts: '#ffffff',
};

export const CATEGORY_LABELS: Record<string, string> = {
  laptop: 'Laptop',
  'dien-thoai': 'Điện thoại',
  'may-tinh-bang': 'Máy tính bảng',
  'phu-kien': 'Phụ kiện',
};

export function imageUrl(imagePath: string | null): string {
  if (!imagePath) return '/placeholder.svg';
  const filename = imagePath.split('/').pop() ?? imagePath;
  return `/api/images/${filename}`;
}

export function validatePhone(phone: string): boolean {
  return /^0\d{9}$/.test(phone);
}

export function validateEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}
=======
  Parts: '#fff',
}

export const CATEGORIES = ['Laptop', 'Phone', 'Tablet', 'Accessory']
export const GRADES = ['A', 'B', 'C', 'Parts']
>>>>>>> xuanan
