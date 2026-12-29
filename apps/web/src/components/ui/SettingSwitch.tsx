export function SettingSwitch({
  label,
  checked,
  onToggle,
}: {
  label: string
  checked: boolean
  onToggle: () => void
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onToggle}
      className={`relative mt-0.5 h-7 w-12 shrink-0 border transition-colors duration-[--dur-fast] ease-out ${
        checked ? 'border-accent bg-accent' : 'border-line-strong bg-surface-2'
      }`}
    >
      <span
        className={`absolute left-0.5 top-0.5 h-[1.375rem] w-[1.375rem] transition-transform duration-[--dur-fast] ease-out ${
          checked ? 'translate-x-5 bg-accent-fg' : 'translate-x-0 bg-fg-muted'
        }`}
      />
    </button>
  )
}
