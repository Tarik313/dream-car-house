import { redirect } from "next/navigation";
import { getManagementAccess } from "@/lib/server/api";
import { getExperienceSectionDashboard } from "@/lib/server/inventory";
import { PageHeader } from "@/components/page-header";
import { State } from "@/components/states";
import { ExperienceClient } from "./experience-client";

export const dynamic = "force-dynamic";

export default async function ExperienceSectionPage() {
  const access = await getManagementAccess();
  if (!access.ok) {
    if (access.error.code === "UNAUTHENTICATED") {
      redirect("/login?next=/workspace/content/experience");
    }
    return (
      <>
        <PageHeader href="/workspace/content/experience" description="Homepage Showrooms" />
        <State title="Access Forbidden" tone="error">
          <p>{access.error.message}</p>
        </State>
      </>
    );
  }

  const res = await getExperienceSectionDashboard();
  if (!res.ok) {
    return (
      <>
        <PageHeader href="/workspace/content/experience" description="Homepage Showrooms" />
        <State title="Failed to Load Experience Section" tone="error">
          <p>{res.error.message}</p>
        </State>
      </>
    );
  }

  return (
    <>
      <PageHeader
        href="/workspace/content/experience"
        description="Inside Our Showrooms — Upload both showroom photos and set click-to-play YouTube video links for the homepage."
      />
      <ExperienceClient
        initialData={res.data}
        userPermissions={access.data.user.permissions}
      />
    </>
  );
}
