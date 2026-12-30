type ProjectCategory = 'front-end' | 'full-stack' | 'mobile-app'

interface IProject {
  title: string
  description: string
  imageSrc: string
  imageAlt: string
  href?: string
  iconSrc?: string
  category: ProjectCategory
  techs: string[]
}

export type { ProjectCategory, IProject }
