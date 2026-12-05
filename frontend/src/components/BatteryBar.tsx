export default function BatteryBar({ value }: { value: number | null }) {
  if (value === null || value === undefined) return null
  const color = value >= 80 ? '#06D6A0' : value >= 50 ? '#FFC145' : '#EF476F'
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <div style={{ flex: 1, height: 8, background: '#e0e0e0', borderRadius: 4, overflow: 'hidden' }}>
        <div style={{ width: `${value}%`, height: '100%', background: color, borderRadius: 4 }} />
      </div>
      <span style={{ fontSize: 13, fontFamily: 'JetBrains Mono, monospace', minWidth: 36 }}>{value}%</span>
    </div>
  )
}
