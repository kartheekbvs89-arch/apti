import { NextResponse } from "next/server";

// Required for static export: mark this route as static
export const dynamic = "force-static";

export async function GET() {
  return NextResponse.json({ message: "Hello, world!" });
}
