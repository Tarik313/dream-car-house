import { redirect } from "next/navigation";
import { getManagementAccess } from "@/lib/server/api";
import { getVisualChroniclesSectionDashboard } from "@/lib/server/inventory";
import { PageHeader } from "@/components/page-header";
import { State } from "@/components/states";
import { ChroniclesClient } from "./chronicles-client";

export const dynamic = "force-dynamic";

export default async function VisualChroniclesPage() {
  const access = await getManagementAccess();
  if (!access.ok) {
    if (access.error.code === "UNAUTHENTICATED") {
      redirect("/login?next=/workspace/content/visual-chronicles");
    }
    return (
      <>
        <PageHeader href="/workspace/content/visual-chronicles" description="Homepage Visual Chronicles" />
        <State title="Access Forbidden" tone="error">
          <p>{access.error.message}</p>
        </State>
      </>
    );
  }

  const res = await getVisualChroniclesSectionDashboard();
  if (!res.ok) {
    return (
      <>
        <PageHeader href="/workspace/content/visual-chronicles" description="Homepage Visual Chronicles" />
        <State title="Failed to Load Visual Chronicles" tone="error">
          <p>{res.error.message}</p>
        </State>
      </>
    );
  }

  return (
    <>
      <PageHeader
        href="/workspace/content/visual-chronicles"
        description="Media & Gallery — Upload photo cards, add Facebook, Instagram, YouTube, TikTok & Threads links, and choose up to 5 Featured cards for the homepage."
      />
      <ChroniclesClient
        initialData={res.data}
        userPermissions={access.data.user.permissions}
      />
    </>
  );
}
