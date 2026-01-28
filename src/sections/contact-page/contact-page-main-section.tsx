'use client'

import { FieldValues, useForm } from 'react-hook-form'

import ContactPageCodeBlockSection from '@/sections/contact-page/contact-page-code-block-section'
import ContactPageFormSection from '@/sections/contact-page/contact-page-form-section'

export default function ContactPageMainSection() {
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<FieldValues>({
    defaultValues: { name: '', email: '', message: '' },
  })

  const [name, email, message] = watch(['name', 'email', 'message'])

  const onSubmitHandler = (data: FieldValues) => {
    console.log(data)
  }

  return (
    <>
      <div className="col-span-12 flex items-center justify-center border-theme-stroke lg:col-span-7 lg:border-r">
        <ContactPageFormSection
          register={register}
          handleSubmit={handleSubmit}
          errors={errors}
          onSubmitHandler={onSubmitHandler}
        />
      </div>

      <div className="hidden px-4 py-14 lg:col-span-5 lg:block">
        <ContactPageCodeBlockSection name={name} email={email} message={message} />
      </div>
    </>
  )
}
