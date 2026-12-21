"use client";

import React, { createContext, useContext } from "react";

/**
 * Site-wide contact numbers coming from the dashboard (Site Settings).
 * Components that are rendered in many places (e.g. VehicleCard) read the
 * WhatsApp number from here instead of a hardcoded value.
 * The fallback is the previous hardcoded number, so output is unchanged
 * when Site Settings has no number.
 */
export const FALLBACK_WHATSAPP_DIGITS = "8801615121312";

/** Normalise any phone text ("+880 1615-121312", "01615121312") to wa.me digits ("8801615121312"). */
export function toWhatsappDigits(raw?: string | null): string {
  let digits = (raw || "").replace(/[^0-9]/g, "");
  if (!digits) return FALLBACK_WHATSAPP_DIGITS;
  if (digits.startsWith("0")) digits = "88" + digits;
  else if (!digits.startsWith("880") && digits.length === 10) digits = "880" + digits;
  return digits;
}

const ContactContext = createContext<string>(FALLBACK_WHATSAPP_DIGITS);

export function ContactProvider({
  whatsapp,
  children,
}: {
  whatsapp?: string | null;
  children: React.ReactNode;
}) {
  return (
    <ContactContext.Provider value={toWhatsappDigits(whatsapp)}>{children}</ContactContext.Provider>
  );
}

/** WhatsApp number (digits only, with country code) from Site Settings. */
export function useWhatsappDigits(): string {
  return useContext(ContactContext);
}
