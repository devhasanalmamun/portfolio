import type { Metadata } from 'next'

import AdminDashboardFooter from '@/layouts/dashboard-admin/admin-dashboard-footer'
import AdminDashboardNavbar from '@/layouts/dashboard-admin/admin-dashboard-navbar'

export const metadata: Metadata = {
  title: 'Dashboard',
  robots: { index: false, follow: false },
}

interface IProps {
  children: React.ReactNode
}

export default function AdminDashboardLayout(props: IProps) {
  return (
    <>
      <AdminDashboardNavbar />
      <main>{props.children}</main>
      <AdminDashboardFooter />
    </>
  )
}
