import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { googleConfigurado, urlAutorizacionGoogle } from "@/lib/google/calendar";

export async function GET() {
  const sesion = await auth();
  if (!sesion?.user) {
    return NextResponse.redirect(new URL("/login", process.env.GOOGLE_REDIRECT_URI ?? "http://localhost:3000"));
  }
  if (!googleConfigurado()) {
    return NextResponse.json(
      { error: "Google Calendar no está configurado todavía. Revisa .env.example." },
      { status: 400 }
    );
  }
  return NextResponse.redirect(urlAutorizacionGoogle(sesion.user.id));
}
