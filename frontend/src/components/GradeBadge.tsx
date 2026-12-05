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
}
