import AppFooter from '@/layouts/landings/app-footer'
import AppNavbar from '@/layouts/landings/app-navbar'

interface IProps {
  children: React.ReactNode
}

export default function AppLayout(props: IProps) {
  return (
    <>
      <AppNavbar />
      <main className="relative flex-1">{props.children}</main>
      <AppFooter />
    </>
  )
}
