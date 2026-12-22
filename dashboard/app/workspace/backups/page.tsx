import { redirect } from "next/navigation";
import { getBackups } from "@/lib/server/backups";
import { PageHeader } from "@/components/page-header";
import { State } from "@/components/states";
import { BackupsClient } from "./backups-client";

export const dynamic = "force-dynamic";

const DESCRIPTION = "Daily automatic backups of the website (database and all photos). Download one to keep a copy safe outside the server.";

export default async function BackupsPage() {
  const res = await getBackups();
  if (!res.ok) {
    if (res.error.code === "UNAUTHENTICATED") {
      redirect("/login?next=/workspace/backups");
    }
    return (
      <>
        <PageHeader href="/workspace/backups" description={DESCRIPTION} />
        <State title={res.error.code === "FORBIDDEN" ? "Access Required" : "Failed to Load Backups"} tone="error">
          <p>{res.error.message}</p>
        </State>
      </>
    );
  }

  return (
    <>
      <PageHeader href="/workspace/backups" description={DESCRIPTION} />
      <BackupsClient initialData={res.data} />
    </>
  );
}
