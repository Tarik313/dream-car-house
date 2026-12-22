"use server";

import { revalidatePath } from "next/cache";
import { getDashboardActionAuthContext as getAuthContext } from "@/lib/server/auth";
import { requestDashboard, type ApiResult } from "@/lib/server/transport";
import type {
  VisualChroniclesSectionItem,
  VisualChroniclesItemData,
  VipSanctuarySectionItem,
} from "@/lib/types";

// ----------------- Visual Chronicles & New Arrival Section Actions -----------------
function revalidateFrontendMedia(): void {
  try {
    const frontendUrl = process.env.FRONTEND_INTERNAL_URL || "http://frontend:3000";
    const secret = process.env.REVALIDATE_SECRET?.trim() || "";
    if (!secret) return;
    fetch(`${frontendUrl}/api/revalidate?path=/&path=/gallery/&path=/new-arrivals/&tag=home-sections`, {
      headers: { Authorization: `Bearer ${secret}` },
      signal: AbortSignal.timeout(3000),
    }).catch(() => {});
  } catch {
    // Fire-and-forget fallback
  }
}

async function getMediaSectionDashboard(apiPrefix: string): Promise<ApiResult<VisualChroniclesSectionItem>> {
  const { origin, cookieHeader, csrftoken } = await getAuthContext();
  return requestDashboard<VisualChroniclesSectionItem>({
    origin,
    path: `${apiPrefix}/`,
    method: "GET",
    cookie: cookieHeader,
    csrfToken: csrftoken,
    decode: (val) => val as VisualChroniclesSectionItem,
  });
}

async function updateMediaSection(
  apiPrefix: string,
  dashboardPath: string,
  payload: Record<string, unknown> | FormData
): Promise<ApiResult<VisualChroniclesSectionItem>> {
  const { origin, cookieHeader, csrftoken } = await getAuthContext();
  const body =
    payload instanceof FormData
      ? Object.fromEntries(
          Array.from(payload.entries()).map(([k, v]) => [
            k,
            k === "is_active" ? v === "true" : String(v),
          ])
        )
      : payload;

  const res = await requestDashboard<VisualChroniclesSectionItem>({
    origin,
    path: `${apiPrefix}/`,
    method: "POST",
    body,
    cookie: cookieHeader,
    csrfToken: csrftoken,
    decode: (val) => val as VisualChroniclesSectionItem,
  });
  if (res.ok) {
    revalidatePath(dashboardPath);
    revalidateFrontendMedia();
  }
  return res;
}

async function updateMediaItem(
  apiPrefix: string,
  dashboardPath: string,
  id: number,
  formData: FormData
): Promise<ApiResult<VisualChroniclesItemData>> {
  const { origin, cookieHeader, csrftoken } = await getAuthContext();
  const res = await requestDashboard<VisualChroniclesItemData>({
    origin,
    path: `${apiPrefix}/items/${id}/`,
    method: "PATCH",
    body: formData,
    cookie: cookieHeader,
    csrfToken: csrftoken,
    decode: (val) => val as VisualChroniclesItemData,
  });
  if (res.ok) {
    revalidatePath(dashboardPath);
    revalidateFrontendMedia();
  }
  return res;
}

async function createMediaItem(
  apiPrefix: string,
  dashboardPath: string,
  formData: FormData
): Promise<ApiResult<VisualChroniclesItemData>> {
  const { origin, cookieHeader, csrftoken } = await getAuthContext();
  const res = await requestDashboard<VisualChroniclesItemData>({
    origin,
    path: `${apiPrefix}/items/`,
    method: "POST",
    body: formData,
    cookie: cookieHeader,
    csrfToken: csrftoken,
    decode: (val) => val as VisualChroniclesItemData,
  });
  if (res.ok) {
    revalidatePath(dashboardPath);
    revalidateFrontendMedia();
  }
  return res;
}

async function deleteMediaItem(
  apiPrefix: string,
  dashboardPath: string,
  id: number
): Promise<ApiResult<{ success: boolean }>> {
  const { origin, cookieHeader, csrftoken } = await getAuthContext();
  const res = await requestDashboard<{ success: boolean }>({
    origin,
    path: `${apiPrefix}/items/${id}/`,
    method: "DELETE",
    cookie: cookieHeader,
    csrfToken: csrftoken,
    decode: () => ({ success: true }),
  });
  if (res.ok) {
    revalidatePath(dashboardPath);
    revalidateFrontendMedia();
  }
  return res;
}

export async function getVisualChroniclesSectionDashboardAction(): Promise<ApiResult<VisualChroniclesSectionItem>> {
  return getMediaSectionDashboard("visual-chronicles");
}

export async function updateVisualChroniclesSectionAction(
  payload: Record<string, unknown> | FormData
): Promise<ApiResult<VisualChroniclesSectionItem>> {
  return updateMediaSection("visual-chronicles", "/workspace/content/visual-chronicles", payload);
}

export async function updateVisualChroniclesItemAction(
  id: number,
  formData: FormData
): Promise<ApiResult<VisualChroniclesItemData>> {
  return updateMediaItem("visual-chronicles", "/workspace/content/visual-chronicles", id, formData);
}

export async function createVisualChroniclesItemAction(
  formData: FormData
): Promise<ApiResult<VisualChroniclesItemData>> {
  return createMediaItem("visual-chronicles", "/workspace/content/visual-chronicles", formData);
}

export async function deleteVisualChroniclesItemAction(
  id: number
): Promise<ApiResult<{ success: boolean }>> {
  return deleteMediaItem("visual-chronicles", "/workspace/content/visual-chronicles", id);
}

export async function getNewArrivalSectionDashboardAction(): Promise<ApiResult<VisualChroniclesSectionItem>> {
  return getMediaSectionDashboard("new-arrivals");
}

export async function updateNewArrivalSectionAction(
  payload: Record<string, unknown> | FormData
): Promise<ApiResult<VisualChroniclesSectionItem>> {
  return updateMediaSection("new-arrivals", "/workspace/content/new-arrivals", payload);
}

export async function updateNewArrivalItemAction(
  id: number,
  formData: FormData
): Promise<ApiResult<VisualChroniclesItemData>> {
  return updateMediaItem("new-arrivals", "/workspace/content/new-arrivals", id, formData);
}

export async function createNewArrivalItemAction(
  formData: FormData
): Promise<ApiResult<VisualChroniclesItemData>> {
  return createMediaItem("new-arrivals", "/workspace/content/new-arrivals", formData);
}

export async function deleteNewArrivalItemAction(
  id: number
): Promise<ApiResult<{ success: boolean }>> {
  return deleteMediaItem("new-arrivals", "/workspace/content/new-arrivals", id);
}

// ----------------- VIP Sanctuary Section Actions -----------------
export async function getVipSanctuarySectionDashboardAction(): Promise<ApiResult<VipSanctuarySectionItem>> {
  const { origin, cookieHeader, csrftoken } = await getAuthContext();
  return requestDashboard<VipSanctuarySectionItem>({
    origin,
    path: "vip-sanctuary/",
    method: "GET",
    cookie: cookieHeader,
    csrfToken: csrftoken,
    decode: (val) => val as VipSanctuarySectionItem,
  });
}

export async function updateVipSanctuarySectionAction(
  formData: FormData
): Promise<ApiResult<VipSanctuarySectionItem>> {
  const { origin, cookieHeader, csrftoken } = await getAuthContext();
  const res = await requestDashboard<VipSanctuarySectionItem>({
    origin,
    path: "vip-sanctuary/",
    method: "POST",
    body: formData,
    cookie: cookieHeader,
    csrfToken: csrftoken,
    decode: (val) => val as VipSanctuarySectionItem,
  });
  if (res.ok) {
    revalidatePath("/workspace/content/vip-sanctuary");
  }
  return res;
}
