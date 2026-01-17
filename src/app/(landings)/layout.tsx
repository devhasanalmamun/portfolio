import AppFooter from '@/layouts/landings/app-footer'
import AppNavbar from '@/layouts/landings/app-navbar'

interface IProps {
  children: React.ReactNode
}

export default function AppLayout(props: IProps) {
  return (
    <>
      <AppNavbar />
      <main className="relative h-full flex-1 overflow-x-hidden overflow-y-auto">{props.children}</main>
      <AppFooter />
    </>
  )
}
