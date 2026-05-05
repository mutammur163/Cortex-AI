import { motion } from 'framer-motion'

const fadeUp = { hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }

/**
 * Consistent section heading block:
 *  - eyebrow: small-caps label (e.g. "FEATURES") in a muted accent color
 *  - title: bold Outfit h2
 *  - subtitle: optional muted paragraph
 *
 * @param {string}  eyebrow     - e.g. "Features"
 * @param {string}  eyebrowColor - Tailwind text class, default "text-violet-400"
 * @param {ReactNode} title     - The main heading (can include <span> gradient)
 * @param {string}  subtitle    - Optional supporting sentence
 * @param {string}  align       - "center" | "left"  (default "center")
 * @param {boolean} animate     - whileInView animation (default true)
 */
export default function SectionHeader({
  eyebrow,
  eyebrowColor = 'text-violet-400',
  title,
  subtitle,
  align = 'center',
  animate = true,
}) {
  const alignClass = align === 'left' ? 'text-left' : 'flex flex-col items-center text-center'

  const Wrapper = animate ? motion.div : 'div'
  const wrapperProps = animate
    ? {
        initial: 'hidden',
        whileInView: 'visible',
        viewport: { once: true },
        variants: { visible: { transition: { staggerChildren: 0.1 } } },
      }
    : {}

  const Item = animate ? motion.div : 'div'
  const itemProps = animate ? { variants: fadeUp } : {}

  return (
    <Wrapper {...wrapperProps} className={`${alignClass} mb-12`}>
      {eyebrow && (
        <Item {...itemProps}>
          <p
            className={`text-xs font-bold uppercase tracking-[0.18em] mb-3 ${eyebrowColor}`}
          >
            {eyebrow}
          </p>
        </Item>
      )}
      <Item {...itemProps}>
        <h2
          className="text-2xl md:text-3xl font-semibold text-white"
          style={{ fontFamily: 'Outfit', lineHeight: '1.2', letterSpacing: '-0.02em' }}
        >
          {title}
        </h2>
      </Item>
      {subtitle && (
        <Item {...itemProps}>
          <p className="mt-3 text-sm text-slate-400 max-w-xl mx-auto" style={{ lineHeight: '1.7' }}>
            {subtitle}
          </p>
        </Item>
      )}
    </Wrapper>
  )
}
