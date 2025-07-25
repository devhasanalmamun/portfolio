import FormInput from "@/components/form/form-Input";
import { Button } from "@/components/ui/button";
import Heading from "@/components/ui/heading";

import Hero from "@/partials/homepage/hero-section";

export default function Home() {
  return (
    <div>
      <Hero />

      <Heading variant="h2">Sub Title</Heading>
      <Button variant="secondary">Submit</Button>

      <form>
        <FormInput label="Email" type="email" required />
        <FormInput label="Password" type="password" required />
      </form>
    </div>
  );
}
