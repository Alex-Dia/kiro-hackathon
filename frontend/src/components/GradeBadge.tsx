<<<<<<< HEAD
import { GRADE_LABELS, GRADE_COLORS, GRADE_TEXT } from '../format';

interface Props {
  grade: string;
  showLabel?: boolean;
}

export function GradeBadge({ grade, showLabel = true }: Props) {
  const bg = GRADE_COLORS[grade] || '#ccc';
  const color = GRADE_TEXT[grade] || '#000';
  const label = GRADE_LABELS[grade] || grade;

  return (
    <span style={{
      background: bg,
      color,
      padding: '2px 8px',
      borderRadius: '6px',
      fontSize: '0.75rem',
      fontWeight: 600,
      letterSpacing: '0.03em',
      display: 'inline-block',
      fontFamily: 'Instrument Sans, sans-serif',
    }}>
      {grade}{showLabel && label !== grade ? ` · ${label}` : ''}
    </span>
  );
=======
import { GRADE_COLORS, GRADE_TEXT_COLORS, GRADE_LABELS } from '../utils'

export default function GradeBadge({ grade }: { grade: string }) {
  return (
    <span style={{
      background: GRADE_COLORS[grade] || '#ccc',
      color: GRADE_TEXT_COLORS[grade] || '#000',
      borderRadius: 4,
      padding: '2px 8px',
      fontSize: 12,
      fontWeight: 700,
      fontFamily: 'JetBrains Mono, monospace',
    }}>
      {grade} — {GRADE_LABELS[grade] || grade}
    </span>
  )
>>>>>>> xuanan
}
