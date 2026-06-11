import { useCallback, useEffect, useRef, useState } from 'react'

const FOX_IMAGES = ['/fox-robot-1.png', '/fox-robot-2.png', '/fox-robot-3.png'] as const

const FOX_QUIPS = [
  'Scanning job boards…',
  'Your next interview is loading.',
  'Drop your CV in Telegram.',
  'I never apply without your tap.',
  'Tap to cycle my hologram.',
  'Found a 9/10 match for you.',
  'Gmail draft ready when you are.',
] as const

type FoxRobotShowcaseProps = {
  className?: string
  /** Auto-cycle poses; pauses while you interact */
  cycle?: boolean
  intervalMs?: number
  interactive?: boolean
}

export function FoxRobotShowcase({
  className = '',
  cycle = true,
  intervalMs = 4500,
  interactive = true,
}: FoxRobotShowcaseProps) {
  const stageRef = useRef<HTMLDivElement>(null)
  const resumeTimer = useRef<number | null>(null)
  const quipTimer = useRef<number | null>(null)

  const [active, setActive] = useState(0)
  const [loaded, setLoaded] = useState(() => new Set<number>([0]))
  const [paused, setPaused] = useState(false)
  const [hovering, setHovering] = useState(false)
  const [pulsing, setPulsing] = useState(false)
  const [quip, setQuip] = useState<string | null>(null)
  const [tilt, setTilt] = useState({ x: 0, y: 0 })
  const [glow, setGlow] = useState({ x: 0, y: 0 })

  const clearResumeTimer = () => {
    if (resumeTimer.current !== null) {
      window.clearTimeout(resumeTimer.current)
      resumeTimer.current = null
    }
  }

  const scheduleResume = useCallback(() => {
    if (!cycle) return
    clearResumeTimer()
    resumeTimer.current = window.setTimeout(() => setPaused(false), 8000)
  }, [cycle])

  const pauseInteraction = useCallback(() => {
    setPaused(true)
    scheduleResume()
  }, [scheduleResume])

  useEffect(() => {
    if (!cycle || paused) return
    const id = window.setInterval(
      () => setActive((i) => (i + 1) % FOX_IMAGES.length),
      intervalMs,
    )
    return () => window.clearInterval(id)
  }, [cycle, intervalMs, paused])

  useEffect(() => {
    const next = (active + 1) % FOX_IMAGES.length
    setLoaded((prev) => {
      const out = new Set(prev)
      out.add(active)
      out.add(next)
      return out
    })
  }, [active])

  useEffect(
    () => () => {
      clearResumeTimer()
      if (quipTimer.current !== null) window.clearTimeout(quipTimer.current)
    },
    [],
  )

  const showQuip = useCallback(() => {
    setQuip(FOX_QUIPS[Math.floor(Math.random() * FOX_QUIPS.length)])
    if (quipTimer.current !== null) window.clearTimeout(quipTimer.current)
    quipTimer.current = window.setTimeout(() => setQuip(null), 2800)
  }, [])

  const nextPose = useCallback(() => {
    setActive((i) => (i + 1) % FOX_IMAGES.length)
    setPulsing(true)
    window.setTimeout(() => setPulsing(false), 400)
    showQuip()
    pauseInteraction()
  }, [pauseInteraction, showQuip])

  const updateTilt = useCallback(
    (clientX: number, clientY: number) => {
      const el = stageRef.current
      if (!el || !interactive) return
      const rect = el.getBoundingClientRect()
      const nx = (clientX - rect.left) / rect.width - 0.5
      const ny = (clientY - rect.top) / rect.height - 0.5
      setTilt({ x: ny * -14, y: nx * 14 })
      setGlow({ x: nx, y: ny })
    },
    [interactive],
  )

  const resetTilt = useCallback(() => {
    setTilt({ x: 0, y: 0 })
    setGlow({ x: 0, y: 0 })
  }, [])

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!interactive) return
    updateTilt(e.clientX, e.clientY)
    pauseInteraction()
  }

  const onPointerLeave = () => {
    setHovering(false)
    resetTilt()
    scheduleResume()
  }

  const onPointerEnter = () => {
    setHovering(true)
    pauseInteraction()
  }

  const onClick = () => {
    if (!interactive) return
    nextPose()
  }

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (!interactive) return
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      nextPose()
    }
  }

  return (
    <div
      ref={stageRef}
      className={[
        'fox-robot-stage',
        interactive && 'fox-robot-stage--interactive',
        hovering && 'fox-robot-stage--hover',
        pulsing && 'fox-robot-stage--pulse',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      style={
        {
          '--fox-tilt-x': `${tilt.x}deg`,
          '--fox-tilt-y': `${tilt.y}deg`,
          '--fox-glow-x': glow.x,
          '--fox-glow-y': glow.y,
        } as React.CSSProperties
      }
      onPointerMove={onPointerMove}
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
      onClick={onClick}
      onKeyDown={onKeyDown}
      role={interactive ? 'button' : undefined}
      tabIndex={interactive ? 0 : undefined}
      aria-label={
        interactive
          ? `JobFox hologram, pose ${active + 1} of ${FOX_IMAGES.length}. Click to change pose.`
          : undefined
      }
    >
      {interactive && quip && (
        <div className="fox-robot-bubble" role="status">
          {quip}
        </div>
      )}

      <div className="fox-robot-tilt">
        <div className="fox-robot-glow" />
        <div className="fox-robot-scan" />
        {FOX_IMAGES.map((src, i) =>
          loaded.has(i) ? (
            <img
              key={src}
              src={src}
              alt=""
              draggable={false}
              className={`fox-robot-img ${i === active ? 'fox-robot-img--active' : ''}`}
              loading={i === 0 ? 'eager' : 'lazy'}
            />
          ) : null,
        )}
      </div>

      {interactive && (
        <span className="fox-robot-hint" aria-hidden>
          {hovering ? 'Click to switch pose' : 'Move · Click'}
        </span>
      )}
    </div>
  )
}
