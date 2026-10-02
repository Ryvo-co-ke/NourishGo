import "server-only";
import { cookies } from "next/headers";
import { jwtVerify, SignJWT } from "jose";
import { env } from "@/shared/config/env";

interface SessionPayload {
  sub: string;
  version: number;
}

const secretKey = () => new TextEncoder().encode(env().AUTH_SECRET);

/** Stateless signed session cookie. Identity only – roles are always re-read from the database. */
export const sessionStore = {
  async create(userId: string, sessionVersion = 0) {
    const { AUTH_SESSION_MAX_AGE_DAYS, AUTH_COOKIE_NAME, NODE_ENV, APP_URL } = env();
    const maxAge = AUTH_SESSION_MAX_AGE_DAYS * 86_400;
    const token = await new SignJWT({ sub: userId, version: sessionVersion } satisfies SessionPayload)
      .setProtectedHeader({ alg: "HS256" })
      .setIssuedAt()
      .setExpirationTime(`${AUTH_SESSION_MAX_AGE_DAYS}d`)
      .sign(secretKey());
    const store = await cookies();
    store.set(AUTH_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: NODE_ENV === "production" && APP_URL.startsWith("https"),
      path: "/",
      maxAge,
    });
  },

  async read(): Promise<SessionPayload | null> {
    const store = await cookies();
    const token = store.get(env().AUTH_COOKIE_NAME)?.value;
    if (!token) return null;
    try {
      const { payload } = await jwtVerify(token, secretKey());
      return typeof payload.sub === "string" && typeof payload.version === "number"
        ? { sub: payload.sub, version: payload.version }
        : null;
    } catch {
      return null;
    }
  },

  async destroy() {
    const store = await cookies();
    store.delete(env().AUTH_COOKIE_NAME);
  },
};
