import FormInput from "@/components/form/form-Input";
import { Button } from "@/components/ui/button";
import Heading from "@/components/ui/heading";

import Hero from "@/partials/homepage/hero-section";

export default function Home() {
  return (
    <div className="space-y-8 p-4 ">
      <Hero />

      <Heading variant="h2">Sub Title</Heading>
      <Button variant="secondary">Submit</Button>

      <p className="text-4xl font-normal">Whereas disregard and contempt for human rights have resulted</p>

      <p className="text-4xl">Whereas disregard and contempt for human rights have resulted</p>

      <p className="text-4xl">Whereas disregard and contempt for human rights have resulted</p>

      <form>
        <FormInput label="Email" type="email" required />
        <FormInput label="Password" type="password" required />
      </form>

      <p className="text-primary">Lorem ipsum dolor sit amet consectetur adipisicing elit. Ducimus, dolor.</p>
    </div>

    
  );
}
