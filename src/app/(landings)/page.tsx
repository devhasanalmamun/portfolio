import FormInput from "@/components/form/form-Input";
import { Button } from "@/components/ui/button";
import Heading from "@/components/ui/heading";

import Hero from "@/partials/homepage/hero-section";

export default function Home() {
  return (
    <div className="space-y-8 p-4">
      <Hero />

      <Heading variant="h2">Sub Title</Heading>
      <Button variant="secondary">Submit</Button>

      <p className="text-4xl font-ubuntu font-normal text-gray-900">Whereas disregard and contempt for human rights have resulted</p>

      <p className="text-4xl font-roboto text-gray-900">Whereas disregard and contempt for human rights have resulted</p>

      <p className="text-4xl text-gray-900">Whereas disregard and contempt for human rights have resulted</p>

      <form>
        <FormInput label="Email" type="email" required />
        <FormInput label="Password" type="password" required />
      </form>
    </div>
  );
}
