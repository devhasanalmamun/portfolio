import { BotIcon, MonitorIcon, ServerIcon, SmartphoneIcon } from 'lucide-react'
import { createElement, type ComponentType } from 'react'

import { IconArrowDownFilled } from '@/components/icons'
import { Checkbox } from '@/components/ui/checkbox'
import { ProjectFilter } from '@/types/global'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'

interface IProps {
  activeProjectFilter: ProjectFilter
  setActiveProjectFilter: (projectFilter: ProjectFilter) => void
}

const filterOptions: {
  label: string
  value: ProjectFilter
  icon?: ComponentType<{ className?: string }>
}[] = [
  {
    label: 'All',
    value: 'all',
  },
  {
    label: 'Front End',
    value: 'front-end',
    icon: MonitorIcon,
  },
  {
    label: 'Full Stack',
    value: 'full-stack',
    icon: ServerIcon,
  },
  {
    label: 'Mobile App',
    value: 'mobile-app',
    icon: SmartphoneIcon,
  },
  {
    label: 'Vibe Code',
    value: 'vibe-code',
    icon: BotIcon,
  },
]

export default function ProjectPageSidebarSection(props: IProps) {
  return (
    <div className="mx-auto w-full">
      <p className="flex items-center gap-3 bg-theme-backdrop px-6 py-3 text-theme-heading-foreground lg:border-b lg:border-theme-stroke">
        <IconArrowDownFilled className="mt-1" />
        projects
      </p>

      <div className="space-y-2.5 px-6 py-4">
        {/* All Filter */}
        {filterOptions.map((filter) => (
          <div className="flex items-center gap-6" key={filter.value}>
            <Checkbox
              id={filter.value}
              checked={props.activeProjectFilter === filter.value}
              onCheckedChange={(checked) => props.setActiveProjectFilter(checked ? filter.value : 'all')}
            />
            <Label
              htmlFor={filter.value}
              className={cn(
                'mb-0 flex cursor-pointer items-center gap-2 font-normal',
                props.activeProjectFilter === filter.value && 'text-theme-heading-foreground',
              )}
            >
              {filter.icon && createElement(filter.icon, { className: 'size-4' })}
              {filter.label}
            </Label>
          </div>
        ))}
      </div>
    </div>
  )
}
