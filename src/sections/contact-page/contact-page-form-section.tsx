import { Label } from '@/components/form/partials/label'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

export default function ContactPageFormSection() {
  return (
    <form className="min-w-sm space-y-6 px-4 py-14">
      <div>
        <Label htmlFor="name">_name:</Label>
        <Input id="name" name="name" type="text" placeholder="ex: Hasan Al Mamun" />
      </div>
      <div>
        <Label htmlFor="email">_email:</Label>
        <Input id="email" name="email" type="email" placeholder="ex: dev.hasanalmamun@gmail.com" />
      </div>
      <div>
        <Label htmlFor="message">_message:</Label>
        <Textarea id="message" name="message" placeholder="ex: I want to discuss about the project" />
      </div>

      <Button type="submit">submit-message</Button>
    </form>
  )
}
