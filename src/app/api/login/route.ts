import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getUserByEmail, verifyPassword } from "@/lib/users";
import { signSession, SESSION_COOKIE_NAME } from "@/lib/session";

export async function POST(request: Request) {
  const { email, password } = (await request.json()) as { email: string; password: string };

  if (!email || !password) {
    return NextResponse.json({ error: "email and password are required" }, { status: 400 });
  }

  const user = await getUserByEmail(email);
  if (!user || !verifyPassword(password, user.passwordSalt, user.passwordHash)) {
    return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
  }

  const token = await signSession({ sub: user.id, email: user.email, name: user.name, role: user.role });

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 12,
  });

  return NextResponse.json({ email: user.email, name: user.name, role: user.role });
}
