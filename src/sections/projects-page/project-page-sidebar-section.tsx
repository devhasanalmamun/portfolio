import { BotIcon, MonitorIcon, ServerIcon, SmartphoneIcon } from 'lucide-react'

import { IconArrowDownFilled } from '@/components/icons'
import { Checkbox } from '@/components/ui/checkbox'
import { ProjectFilter } from '@/types/global'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'

interface IProps {
  activeProjectFilter: ProjectFilter
  setActiveProjectFilter: (projectFilter: ProjectFilter) => void
}

export default function ProjectPageSidebarSection(props: IProps) {
  return (
    <div>
      <p className="flex items-center gap-3 border-b border-theme-stroke px-6 py-3 text-theme-heading-foreground">
        <IconArrowDownFilled className="mt-1" />
        projects
      </p>

      <div className="space-y-2.5 px-6 py-4">
        {/* All Filter */}
        <div className="flex items-center gap-6">
          <Checkbox
            id="all"
            checked={props.activeProjectFilter === 'all'}
            onCheckedChange={(checked) => props.setActiveProjectFilter(checked === true ? 'all' : 'all')}
          />
          <Label
            htmlFor="all"
            className={cn(
              'mb-0 flex cursor-pointer items-center gap-2 font-normal',
              props.activeProjectFilter === 'all' && 'text-theme-heading-foreground',
            )}
          >
            All
          </Label>
        </div>
        {/* Front-end Filter */}
        <div className="flex items-center gap-6">
          <Checkbox
            id="front-end"
            checked={props.activeProjectFilter === 'front-end'}
            onCheckedChange={(checked) => props.setActiveProjectFilter(checked === true ? 'front-end' : 'all')}
          />
          <Label
            htmlFor="front-end"
            className={cn(
              'mb-0 flex cursor-pointer items-center gap-2 font-normal',
              props.activeProjectFilter === 'front-end' && 'text-theme-heading-foreground',
            )}
          >
            <MonitorIcon className="size-4" />
            Front End
          </Label>
        </div>

        {/* Css Filter */}
        <div className="flex items-center gap-6">
          <Checkbox
            id="full-stack"
            checked={props.activeProjectFilter === 'full-stack'}
            onCheckedChange={(checked) => props.setActiveProjectFilter(checked === true ? 'full-stack' : 'all')}
          />
          <Label
            htmlFor="full-stack"
            className={cn(
              'mb-0 flex cursor-pointer items-center gap-2 font-normal',
              props.activeProjectFilter === 'full-stack' && 'text-theme-heading-foreground',
            )}
          >
            <ServerIcon className="size-4" />
            Full Stack
          </Label>
        </div>

        {/* React Filter */}
        <div className="flex items-center gap-6">
          <Checkbox
            id="mobile-app"
            checked={props.activeProjectFilter === 'mobile-app'}
            onCheckedChange={(checked) => props.setActiveProjectFilter(checked === true ? 'mobile-app' : 'all')}
          />
          <Label
            htmlFor="mobile-app"
            className={cn(
              'mb-0 flex cursor-pointer items-center gap-2 font-normal',
              props.activeProjectFilter === 'mobile-app' && 'text-theme-heading-foreground',
            )}
          >
            <SmartphoneIcon className="size-4" />
            Mobile App
          </Label>
        </div>

        {/* Nextjs Filter */}
        <div className="flex items-center gap-6">
          <Checkbox
            id="vibe-code"
            checked={props.activeProjectFilter === 'vibe-code'}
            onCheckedChange={(checked) => props.setActiveProjectFilter(checked === true ? 'vibe-code' : 'all')}
          />
          <Label
            htmlFor="vibe-code"
            className={cn(
              'mb-0 flex cursor-pointer items-center gap-2 font-normal',
              props.activeProjectFilter === 'vibe-code' && 'text-theme-heading-foreground',
            )}
          >
            <BotIcon className="size-4" />
            Vibe Code
          </Label>
        </div>
      </div>
    </div>
  )
}
