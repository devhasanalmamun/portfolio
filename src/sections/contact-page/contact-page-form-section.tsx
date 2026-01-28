import { FieldErrors, FieldValues, UseFormHandleSubmit, UseFormRegister } from 'react-hook-form'

import { Textarea } from '@/components/ui/textarea'
import FormError from '@/components/ui/form-error'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'

interface IProps {
  register: UseFormRegister<FieldValues>
  handleSubmit: UseFormHandleSubmit<FieldValues>
  errors: FieldErrors<FieldValues>
  onSubmitHandler: (data: FieldValues) => void
}

const validationRules = {
  name: {
    required: 'Name is required',
    minLength: { value: 3, message: 'Name must be at least 3 characters' },
    maxLength: { value: 64, message: 'Name must not exceed 64 characters' },
  },
  email: {
    required: 'Email is required',
    pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Please enter a valid email address' },
  },
  message: {
    required: 'Message is required',
    minLength: { value: 8, message: 'Message must be at least 8 characters' },
    maxLength: { value: 2048, message: 'Message must not exceed 2048 characters' },
  },
}

export default function ContactPageFormSection(props: IProps) {
  return (
    <form className="min-w-full space-y-6 px-4 py-14 sm:min-w-sm" onSubmit={props.handleSubmit(props.onSubmitHandler)}>
      <div>
        <Label htmlFor="name">_name:</Label>
        <Input
          className={cn(props.errors.name && 'border-theme-error/50 focus-visible:border-theme-error/70')}
          type="text"
          {...props.register('name', validationRules.name)}
          id="name"
          placeholder="ex: Hasan Al Mamun"
        />
        {props.errors.name && <FormError message={props.errors.name.message as string} />}
      </div>
      <div>
        <Label htmlFor="email">_email:</Label>
        <Input
          className={cn(props.errors.email && 'border-theme-error/50 focus-visible:border-theme-error/70')}
          type="email"
          id="email"
          {...props.register('email', validationRules.email)}
          placeholder="ex: dev.hasanalmamun@gmail.com"
        />
        {props.errors.email && <FormError message={props.errors.email.message as string} />}
      </div>
      <div>
        <Label htmlFor="message">_message:</Label>
        <Textarea
          className={cn(props.errors.message && 'border-theme-error/50 focus-visible:border-theme-error/70')}
          id="message"
          {...props.register('message', validationRules.message)}
          placeholder="ex: I want to discuss about the project"
        />
        {props.errors.message && <FormError message={props.errors.message.message as string} />}
      </div>

      <Button type="submit">submit-message</Button>
    </form>
  )
}
