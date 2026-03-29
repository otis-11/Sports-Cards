"use client"

import { cn } from "@/lib/utils"

export function ScoreRing({
  score,
  size = 40,
  label,
  className,
}: {
  score: number
  size?: number
  label?: string
  className?: string
}) {
  const radius = (size - 6) / 2
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (score / 100) * circumference
  const color =
    score >= 70 ? "text-emerald-500" : score >= 40 ? "text-amber-500" : "text-red-400"

  return (
    <div className={cn("flex flex-col items-center gap-0.5", className)}>
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth={3}
            className="text-muted/40"
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth={3}
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            className={color}
          />
        </svg>
        <span className="absolute inset-0 flex items-center justify-center text-[10px] font-bold">
          {score}
        </span>
      </div>
      {label && (
        <span className="text-[9px] text-muted-foreground font-medium">
          {label}
        </span>
      )}
    </div>
  )
}
