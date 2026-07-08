'use client'
import { motion, useSpring, useTransform } from 'framer-motion'
import { useEffect, useState } from 'react'
import { WrappedSlide } from '@/lib/types'

type Props = {
  slide: WrappedSlide
  colors: { primary: string; secondary: string; accent: string }
}

function AnimatedNumber({ value }: { value: string }) {
  const isNumeric = /^[\d,]+$/.test(value.replace(/[,%+]/g, ''))
  const numericValue = parseFloat(value.replace(/[^0-9.]/g, '')) || 0
  const suffix = value.replace(/[\d.,]/g, '')

  const spring = useSpring(0, { stiffness: 40, damping: 15 })
  const display = useTransform(spring, v => {
    if (v >= 1000) return Math.round(v).toLocaleString() + suffix
    if (Number.isInteger(numericValue)) return Math.round(v).toString() + suffix
    return v.toFixed(1) + suffix
  })
  const [displayValue, setDisplayValue] = useState(value)

  useEffect(() => {
    if (!isNumeric) return
    spring.set(numericValue)
  }, [numericValue, isNumeric, spring])

  useEffect(() => {
    if (!isNumeric) return
    const unsub = display.on('change', v => setDisplayValue(v))
    return unsub
  }, [display, isNumeric])

  if (!isNumeric) return <span>{value}</span>
  return <span>{displayValue}</span>
}

export default function BigStatSlide({ slide, colors }: Props) {
  return (
    <div className="relative flex flex-col items-center justify-center h-full text-white text-center px-8 overflow-hidden">
      <div
        className="absolute inset-0"
        style={{
          background: `linear-gradient(135deg, ${colors.primary}22 0%, transparent 50%, ${colors.accent}11 100%)`,
        }}
      />

      {/* Big background number echo */}
      {slide.value && (
        <motion.div
          initial={{ opacity: 0, scale: 1.5 }}
          animate={{ opacity: 0.04, scale: 1 }}
          transition={{ duration: 1 }}
          className="absolute inset-0 flex items-center justify-center select-none pointer-events-none"
          style={{ fontSize: 'clamp(100px, 30vw, 300px)', fontWeight: 900, color: colors.primary }}
        >
          {slide.value}
        </motion.div>
      )}

      <div className="relative z-10 flex flex-col items-center gap-6 max-w-lg">
        {slide.emoji && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 300, damping: 15 }}
            className="text-6xl"
          >
            {slide.emoji}
          </motion.div>
        )}

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="text-lg font-semibold tracking-wider uppercase opacity-60"
        >
          {slide.title}
        </motion.p>

        {slide.value && (
          <motion.div
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.4, type: 'spring', stiffness: 100, damping: 12 }}
            className="font-black leading-none"
            style={{
              fontSize: 'clamp(72px, 18vw, 160px)',
              color: colors.accent,
              textShadow: `0 0 60px ${colors.accent}66`,
            }}
          >
            <AnimatedNumber value={slide.value} />
          </motion.div>
        )}

        {slide.subtitle && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            className="text-2xl opacity-80 font-medium"
          >
            {slide.subtitle}
          </motion.p>
        )}

        {slide.highlight && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1 }}
            className="px-4 py-2 rounded-full text-sm font-bold"
            style={{ background: `${colors.primary}44`, border: `1px solid ${colors.primary}88` }}
          >
            {slide.highlight}
          </motion.div>
        )}
      </div>
    </div>
  )
}
