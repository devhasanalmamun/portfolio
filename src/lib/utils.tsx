import { twMerge } from 'tailwind-merge'
import clsx, { ClassValue } from 'clsx'

import { IconAward, IconGraduationCap, IconHeartHandshake, IconUser } from '@/components/icons'
import { PersonalInfoSection } from '@/types/global'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function isValidPhone(value: string): boolean {
  return /^\+?\d{1,4}?[-.\s]?\(?\d{1,3}\)?[-.\s]?\d{1,4}[-.\s]?\d{1,4}[-.\s]?\d{1,9}$/.test(value)
}

export function generateRandomKeyframes(count: number = 5): number[] {
  const keyframes = []
  for (let i = 0; i < count; i++) {
    // Random between -100px and 100px
    keyframes.push(Math.random() * 200 - 100)
  }
  // Ensure it loops back to start for smooth infinite animation
  keyframes.push(keyframes[0])
  return keyframes
}

export function isRouteActive(pathname: string, href: string, exact = false) {
  if (exact) return pathname === href
  return pathname.startsWith(href)
}

export function normalizeName(name: string) {
  return name.trim().toLowerCase()
}

export function isUniqueViolation(error: any) {
  return error.code === '23505' // postgres unique violation error code
}

export function mapInfoSectionToTitle(activePersonalInfoSection: PersonalInfoSection) {
  const titleMap = {
    bio: 'bio',
    interests: 'interests',
    university: 'university',
    diploma: 'diploma',
  }

  const colorMap = {
    bio: 'bg-red-400',
    interests: 'bg-teal-500',
    university: 'bg-indigo-500',
    diploma: 'bg-indigo-500',
  }

  const iconMap = {
    bio: <IconUser />,
    interests: <IconHeartHandshake />,
    university: <IconGraduationCap />,
    diploma: <IconAward />,
  }

  return {
    title: titleMap[activePersonalInfoSection],
    color: colorMap[activePersonalInfoSection],
    icon: iconMap[activePersonalInfoSection],
  }
}
