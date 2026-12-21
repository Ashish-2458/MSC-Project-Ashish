import { Suspense } from "react";
import { AdminProtected } from "@/components/AdminProtected";
import { ResearchQuestionsSection } from "@/components/ResearchQuestionsSection";

export default function ResearchQuestionsPage() {
  return (
    <Suspense fallback={<div className="admin-lock-wrap">Checking access...</div>}>
      <AdminProtected pageTitle="Research Questions & Literature">
        <ResearchQuestionsSection />
      </AdminProtected>
    </Suspense>
  );
}
