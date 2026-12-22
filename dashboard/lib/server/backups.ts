import "server-only";
import { cookies } from "next/headers";
import { getManagementAccess } from "@/lib/server/api";
import { failure, requestDashboard, type ApiResult } from "@/lib/server/transport";

export type BackupFile = {
  name: string;
  kind: "database" | "media";
  size: number;
  modified: number;
};

export type BackupDay = {
  date: string;
  files: BackupFile[];
};

export type BackupList = {
  available: boolean;
  days: BackupDay[];
};

export async function getBackups(): Promise<ApiResult<BackupList>> {
  const access = await getManagementAccess();
  if (!access.ok) return access;
  if (!access.data.user.is_superuser) {
    return failure("FORBIDDEN", "Only a superuser can see server backups.", 403);
  }

  const cookieStore = await cookies();
  const sessionid = cookieStore.get("sessionid")?.value;
  const csrftoken = cookieStore.get("csrftoken")?.value;
  const cookieHeader = `sessionid=${sessionid}${csrftoken ? `; csrftoken=${csrftoken}` : ""}`;
  const origin = process.env.DASHBOARD_API_ORIGIN || "http://127.0.0.1:8000";

  return requestDashboard<BackupList>({
    origin,
    path: "backups/",
    method: "GET",
    cookie: cookieHeader,
    csrfToken: csrftoken,
    decode: (val) => val as BackupList,
  });
}
