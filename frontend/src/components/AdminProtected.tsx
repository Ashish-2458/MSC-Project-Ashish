import type { ReactNode } from "react";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import { AdminLockScreen, AdminStatusBar } from "./AdminGate";

export async function AdminProtected({
  pageTitle,
  children,
}: {
  pageTitle: string;
  children: ReactNode;
}) {
  const authenticated = await isAdminAuthenticated();

  if (!authenticated) {
    return <AdminLockScreen pageTitle={pageTitle} />;
  }

  return (
    <>
      <AdminStatusBar pageTitle={pageTitle} />
      {children}
    </>
  );
}
