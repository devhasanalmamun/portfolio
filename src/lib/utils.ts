import { twMerge } from 'tailwind-merge'
import clsx, { ClassValue } from 'clsx'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function normalizeName(name: string) {
  return name.trim().toLowerCase()
}

export function isUniqueViolation(error: any) {
  return error.code === '23505' // postgres unique violation error code
}
