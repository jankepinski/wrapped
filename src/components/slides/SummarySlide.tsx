'use client'
import { motion } from 'framer-motion'
import { WrappedSlide, WrappedData } from '@/lib/types'

type Props = {
  slide: WrappedSlide
  wrapped: WrappedData
  colors: { primary: string; secondary: string; accent: string }
  onShare?: () => void
}

export default function SummarySlide({ slide, wrapped, colors, onShare }: Props) {
  const shareUrl = typeof window !== 'undefined' ? window.location.href : ''

  const handleShare = async () => {
    onShare?.()
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${wrapped.username}'s ${wrapped.platform} Wrapped`,
          text: slide.description || slide.title,
          url: shareUrl,
        })
      } catch {}
    } else {
      try {
        await navigator.clipboard.writeText(shareUrl)
        alert('Link copied!')
      } catch {}
    }
  }

  return (
    <div className="relative flex flex-col items-center justify-center h-full text-white text-center px-8 overflow-hidden">
      {/* Confetti-like dots */}
      {[...Array(20)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute w-2 h-2 rounded-full"
          style={{
            background: i % 3 === 0 ? colors.accent : i % 3 === 1 ? colors.primary : '#ffffff',
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
          }}
          animate={{
            y: [0, -30, 0],
            opacity: [0, 1, 0],
            scale: [0, 1, 0],
          }}
          transition={{
            duration: 2 + Math.random() * 2,
            repeat: Infinity,
            delay: Math.random() * 3,
          }}
        />
      ))}

      <div
        className="absolute inset-0"
        style={{
          background: `radial-gradient(ellipse at 50% 50%, ${colors.primary}44 0%, transparent 70%)`,
        }}
      />

      <div className="relative z-10 flex flex-col items-center gap-6 max-w-sm">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 200, damping: 10, delay: 0.1 }}
          className="text-7xl"
        >
          {slide.emoji || '🎉'}
        </motion.div>

        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="text-4xl sm:text-5xl font-black"
        >
          {slide.title}
        </motion.h2>

        {slide.description && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="text-lg opacity-75 leading-relaxed"
          >
            {slide.description}
          </motion.p>
        )}

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          className="flex flex-col gap-3 w-full mt-4"
        >
          <button
            onClick={handleShare}
            className="w-full py-4 rounded-2xl font-bold text-black text-lg transition-all hover:scale-105 active:scale-95"
            style={{ background: colors.accent }}
          >
            Share your Wrapped ✨
          </button>

          <a
            href="/"
            className="w-full py-3 rounded-2xl font-semibold text-base transition-all hover:scale-105 active:scale-95 block"
            style={{
              background: 'rgba(255,255,255,0.1)',
              border: '1px solid rgba(255,255,255,0.2)',
            }}
          >
            Generate for another profile →
          </a>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2 }}
          className="text-xs opacity-30 mt-2"
        >
          Generated with Profile Wrapped AI
        </motion.div>
      </div>
    </div>
  )
}
