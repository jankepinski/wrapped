'use client'
import { motion } from 'framer-motion'
import { WrappedSlide } from '@/lib/types'

type Props = {
  slide: WrappedSlide
  colors: { primary: string; secondary: string; accent: string }
}

export default function TopListSlide({ slide, colors }: Props) {
  const items = slide.items || []

  return (
    <div className="relative flex flex-col h-full text-white px-8 py-12 overflow-hidden">
      <div
        className="absolute inset-0"
        style={{
          background: `linear-gradient(180deg, ${colors.primary}33 0%, transparent 40%)`,
        }}
      />

      <div className="relative z-10 flex flex-col h-full">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-2"
        >
          {slide.emoji && <div className="text-4xl mb-3">{slide.emoji}</div>}
          <h2 className="text-3xl sm:text-4xl font-black">{slide.title}</h2>
          {slide.subtitle && (
            <p className="text-base opacity-60 mt-1">{slide.subtitle}</p>
          )}
        </motion.div>

        <div className="flex-1 flex flex-col justify-center gap-3 mt-6">
          {items.map((item, i) => {
            const isTop = i === 0
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -40 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 + i * 0.12, type: 'spring', stiffness: 120, damping: 15 }}
                className="flex items-center gap-4 rounded-2xl px-4 py-3"
                style={{
                  background: isTop
                    ? `linear-gradient(90deg, ${colors.primary}55, ${colors.accent}22)`
                    : `rgba(255,255,255,0.05)`,
                  border: isTop ? `1px solid ${colors.accent}44` : '1px solid rgba(255,255,255,0.08)',
                }}
              >
                <div
                  className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-black shrink-0"
                  style={{
                    background: isTop ? colors.accent : `${colors.primary}55`,
                    color: isTop ? '#000' : '#fff',
                  }}
                >
                  {item.emoji || `#${i + 1}`}
                </div>

                <div className="flex-1 min-w-0">
                  <div className={`font-bold truncate ${isTop ? 'text-lg' : 'text-base'}`}>
                    {item.label}
                  </div>
                </div>

                <div
                  className="text-sm font-bold shrink-0"
                  style={{ color: isTop ? colors.accent : 'rgba(255,255,255,0.5)' }}
                >
                  {item.value}
                </div>
              </motion.div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
