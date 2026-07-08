'use client'
import { motion } from 'framer-motion'
import { WrappedSlide } from '@/lib/types'

type Props = {
  slide: WrappedSlide
  colors: { primary: string; secondary: string; accent: string }
}

export default function PersonalitySlide({ slide, colors }: Props) {
  return (
    <div className="relative flex flex-col items-center justify-center h-full text-white text-center px-8 overflow-hidden">
      {/* Animated background */}
      <motion.div
        className="absolute inset-0"
        animate={{
          background: [
            `radial-gradient(ellipse at 30% 40%, ${colors.primary}55 0%, transparent 60%)`,
            `radial-gradient(ellipse at 70% 60%, ${colors.primary}55 0%, transparent 60%)`,
            `radial-gradient(ellipse at 30% 40%, ${colors.primary}55 0%, transparent 60%)`,
          ],
        }}
        transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
      />
      <div
        className="absolute inset-0"
        style={{ background: `radial-gradient(ellipse at 80% 20%, ${colors.accent}33 0%, transparent 50%)` }}
      />

      <div className="relative z-10 flex flex-col items-center gap-8 max-w-md">
        {slide.emoji && (
          <motion.div
            initial={{ rotate: -10, scale: 0 }}
            animate={{ rotate: 0, scale: 1 }}
            transition={{ type: 'spring', stiffness: 200, damping: 12, delay: 0.1 }}
            className="text-7xl"
          >
            {slide.emoji}
          </motion.div>
        )}

        <div className="flex flex-col items-center gap-3">
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="text-sm font-bold tracking-widest uppercase opacity-50"
          >
            Your personality type
          </motion.p>

          <motion.h2
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5, type: 'spring', stiffness: 100 }}
            className="font-black text-center"
            style={{
              fontSize: 'clamp(36px, 10vw, 64px)',
              background: `linear-gradient(135deg, #fff 0%, ${colors.accent} 100%)`,
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
              lineHeight: 1.1,
            }}
          >
            {slide.highlight || slide.title}
          </motion.h2>
        </div>

        {slide.description && (
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
            className="text-lg opacity-75 leading-relaxed"
          >
            {slide.description}
          </motion.p>
        )}

        {/* Decorative sparkles */}
        {[...Array(6)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute text-xl pointer-events-none select-none"
            style={{
              left: `${10 + i * 15}%`,
              top: `${15 + (i % 3) * 25}%`,
              color: i % 2 === 0 ? colors.accent : colors.primary,
            }}
            animate={{
              opacity: [0, 1, 0],
              scale: [0.5, 1, 0.5],
              y: [0, -15, 0],
            }}
            transition={{
              duration: 2 + i * 0.5,
              repeat: Infinity,
              delay: i * 0.4,
              ease: 'easeInOut',
            }}
          >
            ✦
          </motion.div>
        ))}
      </div>
    </div>
  )
}
