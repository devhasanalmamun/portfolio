import { Button } from '@/components/ui/button'

interface IProps {
  label?: string
  onStart: () => void
}

export default function StartOverlay(props: IProps) {
  return (
    <div className="absolute bottom-0 left-1/2 z-10 mb-8 -translate-x-1/2 opacity-90 backdrop-blur">
      {/* Blur after the click so a later Space/Enter goes to the game instead of re-pressing this button. */}
      <Button
        variant="primary"
        onClick={(event) => {
          event.currentTarget.blur()
          props.onStart()
        }}
      >
        {props.label ?? 'start game'}
      </Button>
    </div>
  )
}
