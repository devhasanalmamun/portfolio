interface IProps {
  name: string
  email: string
  message: string
}

export default function ContactPageCodeBlockSection(props: IProps) {
  return (
    <div>
      <div>
        <p>Name: {props.name}</p>
        <p>Email: {props.email}</p>
        <p>Message: {props.message}</p>
      </div>
    </div>
  )
}
