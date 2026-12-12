import { redirect } from "next/navigation";
import { getManagementAccess } from "@/lib/server/api";
import { getNewArrivalSectionDashboard } from "@/lib/server/inventory";
import { ChroniclesClient } from "../visual-chronicles/chronicles-client";

export const dynamic = "force-dynamic";

export default async function NewArrivalsPage() {
  const access = await getManagementAccess();
  if (!access.ok) {
    redirect("/");
  }

  const res = await getNewArrivalSectionDashboard();
  if (!res.ok) {
    return (
      <div style={{ padding: "24px" }}>
        <div className="card" style={{ padding: "20px", border: "1px solid var(--danger)" }}>
          <h2 style={{ margin: "0 0 8px", color: "var(--danger)" }}>Unable to Load New Arrival</h2>
          <p style={{ margin: 0, color: "var(--text-secondary)" }}>
            {res.error.message || "Could not connect to backend API."}
          </p>
        </div>
      </div>
    );
  }

  return (
    <ChroniclesClient
      mode="new-arrivals"
      initialData={res.data}
      userPermissions={access.data.user.permissions}
    />
  );
}
