// Same path as jobfox/branding.py in job-be — keep the two in sync.
const MARK_PATH =
  'M0 0 L78 72 L349 72 L427 0 L427 280 L214 445 L0 280 Z ' +
  'M100 148 L327 148 L355 176 L355 248 L214 372 L72 248 L72 176 Z'

export function FoxMark({ size = 32, color = 'currentColor' }: { size?: number; color?: string }) {
  return (
    <svg
      width={size}
      height={size * (445 / 427)}
      viewBox="0 0 427 445"
      role="img"
      aria-label="JobFox"
    >
      <path d={MARK_PATH} fill={color} fillRule="evenodd" />
    </svg>
  )
}
