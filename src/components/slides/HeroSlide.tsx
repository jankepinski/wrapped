'use client'
import { motion } from 'framer-motion'
import { WrappedSlide } from '@/lib/types'

type Props = {
  slide: WrappedSlide
  platform: string
  platformEmoji: string
  username: string
  displayName?: string
  colors: { primary: string; secondary: string; accent: string }
}

export default function HeroSlide({ slide, platform, platformEmoji, username, displayName, colors }: Props) {
  return (
    <div className="relative flex flex-col items-center justify-center h-full text-white text-center px-8 overflow-hidden">
      {/* Background gradient */}
      <div
        className="absolute inset-0"
        style={{
          background: `radial-gradient(ellipse at 50% 30%, ${colors.primary}66 0%, transparent 70%),
                       radial-gradient(ellipse at 80% 80%, ${colors.accent}44 0%, transparent 60%)`,
        }}
      />

      {/* Floating blobs */}
      {[...Array(3)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute rounded-full blur-3xl opacity-20"
          style={{
            width: 200 + i * 100,
            height: 200 + i * 100,
            background: i % 2 === 0 ? colors.primary : colors.accent,
            left: `${20 + i * 25}%`,
            top: `${10 + i * 20}%`,
          }}
          animate={{
            scale: [1, 1.15, 1],
            x: [0, 20, 0],
            y: [0, -20, 0],
          }}
          transition={{ duration: 6 + i * 2, repeat: Infinity, ease: 'easeInOut' }}
        />
      ))}

      <div className="relative z-10 flex flex-col items-center gap-6">
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 200, damping: 15, delay: 0.1 }}
          className="text-8xl"
        >
          {platformEmoji}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.6 }}
          className="flex flex-col items-center gap-2"
        >
          <span
            className="text-sm font-bold tracking-widest uppercase"
            style={{ color: colors.accent }}
          >
            {platform} Wrapped
          </span>

          <h1 className="text-5xl sm:text-7xl font-black tracking-tight">
            {displayName || username}
          </h1>

          {displayName && (
            <span className="text-xl opacity-60">@{username}</span>
          )}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scaleX: 0 }}
          animate={{ opacity: 1, scaleX: 1 }}
          transition={{ delay: 0.6, duration: 0.5 }}
          className="h-px w-32 opacity-40"
          style={{ background: colors.accent }}
        />

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="text-xl opacity-70 max-w-sm"
        >
          {slide.subtitle || slide.title}
        </motion.p>
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2 }}
        className="absolute bottom-8 flex flex-col items-center gap-2 opacity-50"
      >
        <span className="text-sm">Tap to continue</span>
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 1.5, repeat: Infinity }}
          className="text-lg"
        >
          ↓
        </motion.div>
      </motion.div>
    </div>
  )
}
