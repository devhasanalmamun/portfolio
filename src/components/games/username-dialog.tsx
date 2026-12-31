import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import FormError from '@/components/ui/form-error'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

interface IProps {
  usernameInput: string
  errorMessage: string
  onUsernameInputChange: (username: string) => void
  onSave: () => void
}

export default function UsernameDialog(props: IProps) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button
          variant="primary"
          className="absolute bottom-0 left-1/2 z-10 mb-8 -translate-x-1/2 opacity-90 backdrop-blur"
        >
          Enter your name
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Enter your user_name</DialogTitle>
          <DialogDescription>Please enter your user_name to save your score</DialogDescription>
        </DialogHeader>
        {/* A form so Enter in the field saves, like the button. */}
        <form
          className="grid gap-4"
          onSubmit={(event) => {
            event.preventDefault()
            props.onSave()
          }}
        >
          <Input
            type="text"
            placeholder="Enter your user_name"
            value={props.usernameInput}
            onChange={(e) => props.onUsernameInputChange(e.target.value)}
          />
          {props.errorMessage && <FormError message={props.errorMessage} />}
          <Button type="submit" variant="primary" className="h-8 w-full">
            Save
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}
