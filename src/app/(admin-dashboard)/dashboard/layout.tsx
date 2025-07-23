import AdminDashboardFooter from "@/layouts/dashboard-admin/admin-dashboard-footer";
import AdminDashboardNavbar from "@/layouts/dashboard-admin/admin-dashboard-navbar";

interface IProps {
  children: React.ReactNode;
}

export default function AdminDashboardLayout(props: IProps) {
  return (
    <>
      <AdminDashboardNavbar />
      <main>{props.children}</main>
      <AdminDashboardFooter />
    </>
  );
}
