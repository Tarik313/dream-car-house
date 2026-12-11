"use server";

import { revalidatePath } from "next/cache";
import { getDashboardActionAuthContext as getAuthContext } from "@/lib/server/auth";
import { requestDashboard, type ApiResult } from "@/lib/server/transport";
import type {
  VisualChroniclesSectionItem,
  VisualChroniclesItemData,
  VipSanctuarySectionItem,
} from "@/lib/types";

// ----------------- Visual Chronicles Section Actions -----------------
function revalidateFrontendMedia(): void {
  try {
    const frontendUrl = process.env.FRONTEND_INTERNAL_URL || "http://frontend:3000";
    const secret = process.env.REVALIDATE_SECRET || "eb1135ca6af00c3bb94920940351dc12";
    fetch(`${frontendUrl}/api/revalidate?path=/&path=/gallery/&tag=home-sections`, {
      headers: { Authorization: `Bearer ${secret}` },
      signal: AbortSignal.timeout(3000),
    }).catch(() => {});
  } catch {
    // Fire-and-forget fallback
  }
}

export async function getVisualChroniclesSectionDashboardAction(): Promise<ApiResult<VisualChroniclesSectionItem>> {
  const { origin, cookieHeader, csrftoken } = await getAuthContext();
  return requestDashboard<VisualChroniclesSectionItem>({
    origin,
    path: "visual-chronicles/",
    method: "GET",
    cookie: cookieHeader,
    csrfToken: csrftoken,
    decode: (val) => val as VisualChroniclesSectionItem,
  });
}

export async function updateVisualChroniclesSectionAction(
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
    path: "visual-chronicles/",
    method: "POST",
    body,
    cookie: cookieHeader,
    csrfToken: csrftoken,
    decode: (val) => val as VisualChroniclesSectionItem,
  });
  if (res.ok) {
    revalidatePath("/workspace/content/visual-chronicles");
    revalidateFrontendMedia();
  }
  return res;
}

export async function updateVisualChroniclesItemAction(
  id: number,
  formData: FormData
): Promise<ApiResult<VisualChroniclesItemData>> {
  const { origin, cookieHeader, csrftoken } = await getAuthContext();
  const res = await requestDashboard<VisualChroniclesItemData>({
    origin,
    path: `visual-chronicles/items/${id}/`,
    method: "PATCH",
    body: formData,
    cookie: cookieHeader,
    csrfToken: csrftoken,
    decode: (val) => val as VisualChroniclesItemData,
  });
  if (res.ok) {
    revalidatePath("/workspace/content/visual-chronicles");
    revalidateFrontendMedia();
  }
  return res;
}

export async function createVisualChroniclesItemAction(
  formData: FormData
): Promise<ApiResult<VisualChroniclesItemData>> {
  const { origin, cookieHeader, csrftoken } = await getAuthContext();
  const res = await requestDashboard<VisualChroniclesItemData>({
    origin,
    path: "visual-chronicles/items/",
    method: "POST",
    body: formData,
    cookie: cookieHeader,
    csrfToken: csrftoken,
    decode: (val) => val as VisualChroniclesItemData,
  });
  if (res.ok) {
    revalidatePath("/workspace/content/visual-chronicles");
    revalidateFrontendMedia();
  }
  return res;
}

export async function deleteVisualChroniclesItemAction(
  id: number
): Promise<ApiResult<{ success: boolean }>> {
  const { origin, cookieHeader, csrftoken } = await getAuthContext();
  const res = await requestDashboard<{ success: boolean }>({
    origin,
    path: `visual-chronicles/items/${id}/`,
    method: "DELETE",
    cookie: cookieHeader,
    csrfToken: csrftoken,
    decode: () => ({ success: true }),
  });
  if (res.ok) {
    revalidatePath("/workspace/content/visual-chronicles");
    revalidateFrontendMedia();
  }
  return res;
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
