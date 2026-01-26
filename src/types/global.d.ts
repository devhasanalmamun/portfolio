type PersonalInfoSection = 'bio' | 'interests' | 'diploma' | 'university'
type ProjectFilter = 'all' | 'front-end' | 'full-stack' | 'mobile-app' | 'vibe-code'

interface IProjectCard {
  title: string
  description: string
  imageSrc: string
  imageAlt: string
  href: string
  category: ProjectFilter
  techs: string[]
}

export type { ProjectFilter, PersonalInfoSection, IProjectCard }
