import { Button } from '@/components/ui/button'

export default function StartOverlay() {
  return (
    <div className="absolute bottom-0 left-1/2 z-10 mb-8 -translate-x-1/2 backdrop-blur">
      <Button variant="primary">start game</Button>
    </div>
  )
}
