"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { getCanonicalAppOrigin } from "@/lib/app-origin";
import { AUTH_PAGES } from "@/lib/auth/email-flows";
import { callAuthEndpoint } from "@/lib/auth/endpoint";
import type { AuthErrorCode } from "@/lib/auth/form-errors";
import {
  type ForgotPasswordState,
  type ResetPasswordState,
  type SignUpState,
  nextFailure,
} from "@/lib/auth/form-state";
import { safeLocalCallback } from "@/lib/auth/local-callback";

const DEAD_LINK_CODES: ReadonlySet<AuthErrorCode> = new Set([
  "INVALID_TOKEN",
  "TOKEN_EXPIRED",
  "USER_NOT_FOUND",
]);

function field(form: FormData, name: string) {
  const value = form.get(name);
  return typeof value === "string" ? value : "";
}

async function applyAuthCookies(setCookieHeaders: readonly string[]) {
  const store = await cookies();
  for (const header of setCookieHeaders) {
    const [nameValue, ...attrs] = header.split(";").map((part) => part.trim());
    const eqIndex = nameValue.indexOf("=");
    if (eqIndex <= 0) continue;
    const name = nameValue.slice(0, eqIndex);
    const value = decodeURIComponent(nameValue.slice(eqIndex + 1));
    const options: {
      httpOnly?: boolean;
      secure?: boolean;
      sameSite?: "lax" | "strict" | "none";
      path?: string;
      maxAge?: number;
      expires?: Date;
    } = {};
    for (const attr of attrs) {
      const [rawKey, ...rest] = attr.split("=");
      const key = rawKey.toLowerCase();
      const val = rest.join("=");
      if (key === "httponly") options.httpOnly = true;
      else if (key === "secure") options.secure = true;
      else if (key === "path" && val) options.path = val;
      else if (key === "max-age" && val) options.maxAge = Number(val);
      else if (key === "expires" && val) options.expires = new Date(val);
      else if (key === "samesite" && (val.toLowerCase() === "lax" || val.toLowerCase() === "strict" || val.toLowerCase() === "none")) {
        options.sameSite = val.toLowerCase() as "lax" | "strict" | "none";
      }
    }
    store.set(name, value, options);
  }
}

export async function signUp(state: SignUpState, form: FormData): Promise<SignUpState> {
  const name = field(form, "name");
  const email = field(form, "email");
  const callbackURL = safeLocalCallback(field(form, "callbackURL"), getCanonicalAppOrigin());
  const result = await callAuthEndpoint("/sign-up/email", {
    name,
    email,
    password: field(form, "password"),
    callbackURL,
  });
  if (!result.ok) {
    return {
      step: "form",
      name,
      email,
      failure: nextFailure(state.step === "form" ? state.failure : null, result.code),
    };
  }
  const skipEmailVerification =
    process.env.NODE_ENV === "development" &&
    !process.env.RESEND_API_KEY?.trim();
  if (skipEmailVerification && result.cookies.length > 0) {
    await applyAuthCookies(result.cookies);
    redirect(callbackURL);
  }
  return { step: "check-email", email };
}

export async function requestPasswordReset(
  state: ForgotPasswordState,
  form: FormData,
): Promise<ForgotPasswordState> {
  const email = field(form, "email");
  const result = await callAuthEndpoint("/request-password-reset", {
    email,
    redirectTo: AUTH_PAGES.resetPassword,
  });
  return result.ok
    ? { step: "sent", email }
    : {
        step: "form",
        email,
        failure: nextFailure(state.step === "form" ? state.failure : null, result.code),
      };
}

export async function resetPassword(
  state: ResetPasswordState,
  form: FormData,
): Promise<ResetPasswordState> {
  const token = field(form, "token");
  if (!token) return { step: "expired" };
  const result = await callAuthEndpoint("/reset-password", {
    token,
    newPassword: field(form, "password"),
  });
  if (result.ok) return { step: "done" };
  if (DEAD_LINK_CODES.has(result.code)) return { step: "expired" };
  return {
    step: "form",
    failure: nextFailure(state.step === "form" ? state.failure : null, result.code),
  };
}
