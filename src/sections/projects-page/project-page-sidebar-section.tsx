import { IconArrowDownFilled, IconCss, IconHtml, IconLaravel, IconNextjs, IconReact } from '@/components/icons'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'
import { ProjectFilter } from '@/types/global'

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
        {/* Html Filter */}
        <div className="flex items-center gap-6">
          <Checkbox
            id="html"
            checked={props.activeProjectFilter === 'html'}
            onCheckedChange={(checked) => props.setActiveProjectFilter(checked === true ? 'html' : 'all')}
          />
          <Label
            htmlFor="html"
            className={cn(
              'mb-0 flex cursor-pointer items-center gap-2 font-normal',
              props.activeProjectFilter === 'html' && 'text-theme-heading-foreground',
            )}
          >
            <IconHtml />
            HTML
          </Label>
        </div>

        {/* Css Filter */}
        <div className="flex items-center gap-6">
          <Checkbox
            id="css"
            checked={props.activeProjectFilter === 'css'}
            onCheckedChange={(checked) => props.setActiveProjectFilter(checked === true ? 'css' : 'all')}
          />
          <Label
            htmlFor="css"
            className={cn(
              'mb-0 flex cursor-pointer items-center gap-2 font-normal',
              props.activeProjectFilter === 'css' && 'text-theme-heading-foreground',
            )}
          >
            <IconCss />
            CSS
          </Label>
        </div>

        {/* React Filter */}
        <div className="flex items-center gap-6">
          <Checkbox
            id="react"
            checked={props.activeProjectFilter === 'react'}
            onCheckedChange={(checked) => props.setActiveProjectFilter(checked === true ? 'react' : 'all')}
          />
          <Label
            htmlFor="react"
            className={cn(
              'mb-0 flex cursor-pointer items-center gap-2 font-normal',
              props.activeProjectFilter === 'react' && 'text-theme-heading-foreground',
            )}
          >
            <IconReact />
            React
          </Label>
        </div>

        {/* Nextjs Filter */}
        <div className="flex items-center gap-6">
          <Checkbox
            id="nextjs"
            checked={props.activeProjectFilter === 'nextjs'}
            onCheckedChange={(checked) => props.setActiveProjectFilter(checked === true ? 'nextjs' : 'all')}
          />
          <Label
            htmlFor="nextjs"
            className={cn(
              'mb-0 flex cursor-pointer items-center gap-2 font-normal',
              props.activeProjectFilter === 'nextjs' && 'text-theme-heading-foreground',
            )}
          >
            <IconNextjs />
            Nextjs
          </Label>
        </div>

        {/* Laravel Filter */}
        <div className="flex items-center gap-6">
          <Checkbox
            id="laravel"
            checked={props.activeProjectFilter === 'laravel'}
            onCheckedChange={(checked) => props.setActiveProjectFilter(checked === true ? 'laravel' : 'all')}
          />
          <Label
            htmlFor="laravel"
            className={cn(
              'mb-0 flex cursor-pointer items-center gap-2 font-normal',
              props.activeProjectFilter === 'laravel' && 'text-theme-heading-foreground',
            )}
          >
            <IconLaravel />
            Laravel
          </Label>
        </div>
      </div>
    </div>
  )
}
