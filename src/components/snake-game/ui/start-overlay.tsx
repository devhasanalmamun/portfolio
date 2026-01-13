import { Button } from '@/components/ui/button'

interface IProps {
  startGame: () => void
}

export default function StartOverlay(props: IProps) {
  return (
    <div className="absolute bottom-0 left-1/2 z-10 mb-8 -translate-x-1/2 opacity-90 backdrop-blur">
      <Button variant="primary" onClick={props.startGame}>
        start game
      </Button>
    </div>
  )
}
