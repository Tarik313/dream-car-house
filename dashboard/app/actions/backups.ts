"use server";

import { getDashboardActionAuthContext as getAuthContext } from "@/lib/server/auth";
import { requestDashboard, type ApiResult } from "@/lib/server/transport";

export type BackupDownloadLink = { url: string; expires_in: number };

/** Re-checks the superuser's password on the backend and returns a short-lived, single-use download link. */
export async function requestBackupDownloadAction(file: string, password: string): Promise<ApiResult<BackupDownloadLink>> {
  const { origin, cookieHeader, csrftoken } = await getAuthContext();
  return requestDashboard<BackupDownloadLink>({
    origin,
    path: "backups/download-token/",
    method: "POST",
    body: { file, password },
    cookie: cookieHeader,
    csrfToken: csrftoken,
    decode: (val) => val as BackupDownloadLink,
  });
}
