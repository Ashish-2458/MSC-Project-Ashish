import { Suspense } from "react";
import { AdminProtected } from "@/components/AdminProtected";
import { TrackerSection } from "@/components/TrackerSection";

export default function TrackerPage() {
  return (
    <Suspense fallback={<div className="admin-lock-wrap">Checking access...</div>}>
      <AdminProtected pageTitle="Research Tracker">
        <TrackerSection />
      </AdminProtected>
    </Suspense>
  );
}
