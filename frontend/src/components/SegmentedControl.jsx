import { motion } from 'framer-motion'

/**
 * iOS-style UISegmentedControl: a sliding white "thumb" behind the active
 * option, built with a single shared layoutId so it glides between options
 * instead of snapping.
 */
function SegmentedControl({ options, value, onChange }) {
  return (
    <div className="segmented" role="tablist">
      {options.map(opt => {
        const active = opt.key === value
        return (
          <button
            key={opt.key}
            role="tab"
            aria-selected={active}
            onClick={() => onChange(opt.key)}
            className="segmented-option flex items-center justify-center gap-1.5 h-11 px-2 text-[13px] font-medium rounded-lg transition-colors"
            style={{ color: active ? 'var(--foreground)' : 'var(--muted-foreground)' }}
          >
            {active && (
              <motion.span
                layoutId="segmented-thumb"
                className="segmented-thumb"
                style={{ left: 0, right: 0 }}
                transition={{ type: 'spring', stiffness: 500, damping: 36 }}
              />
            )}
            <span className="relative z-10 truncate">{opt.label}</span>
            {typeof opt.count === 'number' && (
              <span className="relative z-10 text-[11px] text-muted-foreground tabular-nums">
                {opt.count}
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}

export default SegmentedControl
