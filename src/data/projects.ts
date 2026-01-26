import { IProjectCard } from '@/types/global'

const projectsData: IProjectCard[] = [
  {
    title: 'Equiliun',
    description:
      'Equiliun’s solutions are proven to propel economic and environmental sustainability. Our products produce results, promote change, and make an impact.',
    imageSrc: '/assets/images/projects/equiliun.png',
    imageAlt: 'Equiliun',
    href: 'https://equiliun.com/',
    category: 'front-end',
    techs: ['React', 'Next.js', 'Typescript', 'TailwindCss', 'Three.js', 'Framer Motion'],
  },
  {
    title: 'Maiskaa',
    description: `Maiskaa Real Estate Platform: Looking for the right property in North Cyprus? Maiskaa helps you navigate the possibilities whether you're after a cozy sea-view apartment, a spacious villa with a pool, or something that doubles as a smart investment.`,
    imageSrc: '/assets/images/projects/maiskaa.png',
    imageAlt: 'Maiskaa',
    href: 'https://maiskaa.com/',
    category: 'full-stack',
    techs: ['Laravel', 'React', 'Inertia.js', 'Typescript', 'Shadcn', 'TailwindCss', 'MySQL'],
  },
  {
    title: 'Legalink',
    description: `Find Your Lawyer. Book Online. Get Help. Legalink is a platform that helps you find the right lawyer for your needs.`,
    imageSrc: '/assets/images/projects/legalink.png',
    imageAlt: 'Legalink',
    href: 'https://legalink.es/',
    category: 'front-end',
    techs: ['React', 'Typescript', 'Inertia.js', 'Shadcn', 'TailwindCss'],
  },
]

export default projectsData
