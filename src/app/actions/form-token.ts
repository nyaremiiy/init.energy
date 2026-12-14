"use server";

import { issueFormToken } from "@/lib/spam-guard";

/** A signed «form opened at» time; the lead form sends it back with the request. */
export async function getFormToken(): Promise<string> {
  return issueFormToken();
}
