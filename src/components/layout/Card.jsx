import { motion } from 'framer-motion'

/**
 * Standard card shell — glass surface, rounded-2xl, p-6.
 * Use `hover` prop to enable the lift-on-hover animation.
 * Use `noPad` to suppress default padding (for custom layouts).
 */
export default function Card({
  children,
  className = '',
  hover = false,
  noPad = false,
  style = {},
  onClick,
}) {
  const base =
    'glass rounded-2xl border border-[rgba(167,139,250,0.12)] shadow-[0_10px_30px_rgba(0,0,0,0.25)]'
  const pad = noPad ? '' : 'p-4 md:p-6'

  if (hover) {
    return (
      <motion.div
        whileHover={{ y: -4, scale: 1.01 }}
        transition={{ type: 'spring', stiffness: 300, damping: 24 }}
        onClick={onClick}
        className={`${base} ${pad} ${onClick ? 'cursor-pointer' : ''} ${className}`}
        style={style}
      >
        {children}
      </motion.div>
    )
  }

  return (
    <div
      onClick={onClick}
      className={`${base} ${pad} ${onClick ? 'cursor-pointer' : ''} ${className}`}
      style={style}
    >
      {children}
    </div>
  )
}
