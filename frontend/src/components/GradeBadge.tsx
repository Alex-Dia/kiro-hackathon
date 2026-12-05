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
}
