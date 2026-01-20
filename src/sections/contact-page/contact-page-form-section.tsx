import { FieldErrors, FieldValues, UseFormHandleSubmit, UseFormRegister } from 'react-hook-form'

import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'

interface IProps {
  register: UseFormRegister<FieldValues>
  handleSubmit: UseFormHandleSubmit<FieldValues>
  errors: FieldErrors<FieldValues>
  onSubmitHandler: (data: FieldValues) => void
}

export default function ContactPageFormSection(props: IProps) {
  return (
    <form className="min-w-sm space-y-6 px-4 py-14" onSubmit={props.handleSubmit(props.onSubmitHandler)}>
      <div>
        <Label htmlFor="name">_name:</Label>
        <Input type="text" {...props.register('name')} id="name" placeholder="ex: Hasan Al Mamun" />
      </div>
      <div>
        <Label htmlFor="email">_email:</Label>
        <Input type="email" id="email" {...props.register('email')} placeholder="ex: dev.hasanalmamun@gmail.com" />
      </div>
      <div>
        <Label htmlFor="message">_message:</Label>
        <Textarea id="message" {...props.register('message')} placeholder="ex: I want to discuss about the project" />
      </div>

      <Button type="submit">submit-message</Button>
    </form>
  )
}
