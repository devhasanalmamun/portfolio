import { atomOneDark } from 'react-syntax-highlighter/dist/esm/styles/hljs'
import SyntaxHighlighter from 'react-syntax-highlighter'

interface IProps {
  name: string
  email: string
  message: string
}

export default function ContactPageCodeBlockSection(props: IProps) {
  const code = `const button = document.querySelector('button')

  const message = {
    name: "${props.name}",
    email: "${props.email}",
    message: "${props.message}",
  }

  button.addEventListener('click', () => {
    form.send(message)
  })
  `

  return (
    <SyntaxHighlighter
      language="react"
      className="custom-scrollbar"
      style={atomOneDark}
      showLineNumbers={true}
      wrapLines={true}
      customStyle={{
        padding: 0,
        background: 'transparent',
        fontSize: '0.875rem',
        lineHeight: '1.6',
      }}
      lineNumberStyle={{
        minWidth: '2.5rem',
        paddingRight: '1.5rem',
        color: 'var(--color-theme-foreground)',
        opacity: 0.8,
      }}
      codeTagProps={{
        style: {
          fontFamily: 'var(--font-fira-code)',
        },
      }}
    >
      {code}
    </SyntaxHighlighter>
  )
}
