import projectsData from '@/data/projects'
import { IProject } from '@/types/global'

// Fill in once WhatsApp usernames reach Hasan's account (without the @). Empty falls back to the phone number.
const WHATSAPP_USERNAME: string = ''
const WHATSAPP_NUMBER = '8801903098148'

export const CONTACT = {
  email: 'dev.hasanalmamun@gmail.com',
  github: 'https://github.com/devhasanalmamun',
  linkedin: 'https://www.linkedin.com/in/nullishcoalesce/',
  whatsapp: `https://wa.me/${WHATSAPP_USERNAME || WHATSAPP_NUMBER}`,
  whatsappLabel: WHATSAPP_USERNAME ? `@${WHATSAPP_USERNAME}` : '+880 1903 098148',
  cv: '/assets/files/cv-hasan-al-mamun.pdf',
}

const EMAIL_SUBJECT = "Let's talk about a role"

// mailto: does nothing when the visitor has no mail app set up, so web clients are offered alongside it.
export const EMAIL_LINKS = [
  {
    label: 'Gmail',
    href: `https://mail.google.com/mail/?view=cm&fs=1&to=${CONTACT.email}&su=${encodeURIComponent(EMAIL_SUBJECT)}`,
  },
  {
    label: 'Outlook',
    href: `https://outlook.office.com/mail/deeplink/compose?to=${CONTACT.email}&subject=${encodeURIComponent(EMAIL_SUBJECT)}`,
  },
  { label: 'Mail app', href: `mailto:${CONTACT.email}?subject=${encodeURIComponent(EMAIL_SUBJECT)}` },
]

export const FEATURED_APP_ID = 'one-ummah'

export interface IOsApp extends IProject {
  id: string
  packageId: string
}

export interface IOsSite extends IProject {
  id: string
  host: string
}

export function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

function packageIdFrom(href?: string) {
  if (!href) return ''

  return new URL(href).searchParams.get('id') ?? ''
}

function hostFrom(href?: string) {
  if (!href) return ''

  return new URL(href).host.replace(/^www\./, '')
}

export const apps: IOsApp[] = projectsData
  .filter((project) => project.category === 'mobile-app')
  .map((project) => ({ ...project, id: slugify(project.title), packageId: packageIdFrom(project.href) }))

const categoryOrder = { 'full-stack': 0, 'front-end': 1, 'mobile-app': 2 }

export const sites: IOsSite[] = projectsData
  .filter((project) => project.category !== 'mobile-app')
  .sort((a, b) => categoryOrder[a.category] - categoryOrder[b.category])
  .map((project) => ({ ...project, id: slugify(project.title), host: hostFrom(project.href) }))

export function findApp(query: string) {
  const needle = slugify(query)

  return apps.find((app) => app.id === needle || slugify(app.title).replace(/-/g, '') === needle.replace(/-/g, ''))
}

export function findSite(query: string) {
  const needle = slugify(query).replace(/-/g, '')

  return sites.find((site) => site.id.replace(/-/g, '') === needle)
}
