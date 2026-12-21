import type { PublicShowroomBranch } from "@/lib/types";

export type BranchOption = { value: string; label: string };

export type BranchOptionStyle = "appointment" | "sell";

// The wording each form used before branch options came from the dashboard.
// A branch keeps this wording only while its address in Showroom Branches is
// still the one below; once staff change the address (or add a branch), the
// option shows the dashboard's own name and address instead.
const ORIGINAL_ADDRESS: Record<string, string> = {
  kakrail: "18, Shaheed Captain Monsur Ali Soroni, Kakrail, Dhaka-1000",
  gulshan: "House #07, Road #127, Gulshan Avenue, Dhaka-1212",
};

const ORIGINAL_LABEL: Record<BranchOptionStyle, Record<string, string>> = {
  appointment: {
    kakrail: "Kakrail Branch (18, Shaheed Captain Monsur Ali Soroni)",
    gulshan: "Gulshan Branch (House #07, Road #127, Gulshan Avenue)",
  },
  sell: {
    kakrail: "Kakrail Main Flagship Showroom (18, Monsur Ali Soroni)",
    gulshan: "Gulshan Private Lounge (House #07, Road #127, Gulshan Avenue)",
  },
};

function normalize(text: string | null | undefined): string {
  return String(text || "").replace(/\s+/g, " ").trim().toLowerCase();
}

export function branchOptionLabel(branch: PublicShowroomBranch, style: BranchOptionStyle): string {
  const key = normalize(branch.branch_id);
  const original = ORIGINAL_LABEL[style][key];
  if (original && normalize(branch.address) === normalize(ORIGINAL_ADDRESS[key])) {
    return original;
  }
  const name = (branch.short_name || branch.name || branch.branch_id || "").trim();
  const address = (branch.address || "").trim();
  return address ? `${name} (${address})` : name;
}

export function buildBranchOptions(
  branches: PublicShowroomBranch[] | null | undefined,
  style: BranchOptionStyle
): BranchOption[] {
  const list = Array.isArray(branches)
    ? branches.filter((b) => b && b.branch_id && (!b.status || b.status === "PUBLISHED"))
    : [];
  if (list.length === 0) {
    return Object.entries(ORIGINAL_LABEL[style]).map(([value, label]) => ({ value, label }));
  }
  return [...list]
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
    .map((b) => ({ value: b.branch_id, label: branchOptionLabel(b, style) }));
}
