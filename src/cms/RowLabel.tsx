"use client";

import { useRowLabel } from "@payloadcms/ui";

/** Shows what a row says, instead of "Item 01". */
export function RowLabel() {
  const { data, rowNumber } = useRowLabel<Record<string, unknown>>();
  const words = [data?.time, data?.title ?? data?.name ?? data?.question ?? data?.heading ?? data?.text].filter((w) => typeof w === "string" && w).join("  ");
  return <span>{words ? words.slice(0, 90) : `New entry ${(rowNumber ?? 0) + 1}`}</span>;
}
