import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export const riskFromShowRate = (showRate: number) => {
  if (showRate > 90) return 'low'
  if (showRate >= 70) return 'medium'
  return 'high'
}
