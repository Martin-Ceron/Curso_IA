type TranscriptSearchBarProps = {
  value: string
  onChange: (value: string) => void
}

export function TranscriptSearchBar({ value, onChange }: TranscriptSearchBarProps) {
  return (
    <input
      type="search"
      placeholder="Buscar en la transcripción…"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="onmeet-input"
    />
  )
}
