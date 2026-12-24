import { headers } from "next/headers";

/**
 * Pass the visitor's address on to the backend, so its rate limits count each
 * visitor instead of the website server. nginx always overwrites this header.
 */
export async function visitorIpHeader(): Promise<Record<string, string>> {
  const forwarded = (await headers()).get("x-forwarded-for");
  const ip = forwarded?.split(",").pop()?.trim();
  return ip ? { "X-Forwarded-For": ip } : {};
}
