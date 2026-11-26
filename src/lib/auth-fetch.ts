"use client";

import { supabase } from "./supabase";

/**
 * Authenticated fetch wrapper that automatically attaches the active Supabase
 * JWT access token in the Authorization header.
 */
export async function authFetch(
  input: RequestInfo | URL,
  init: RequestInit = {},
): Promise<Response> {
  const {
    data: { session },
  } = await supabase.auth.getSession();

  const headers = new Headers(init.headers || {});
  if (session?.access_token) {
    headers.set("Authorization", `Bearer ${session.access_token}`);
  }

  const res = await fetch(input, {
    ...init,
    headers,
    credentials: "same-origin",
  });

  if (res.status === 401 && typeof window !== "undefined") {
    if (!window.location.pathname.startsWith("/admin/login")) {
      window.location.assign("/admin/login");
    }
  }

  return res;
}
