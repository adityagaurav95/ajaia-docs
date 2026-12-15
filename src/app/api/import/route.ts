import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";
import { convertToHtml, MAX_BYTES } from "@/lib/import";

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
  if (file.size > MAX_BYTES) return NextResponse.json({ error: "File too large (max 2 MB)" }, { status: 413 });

  try {
    const { title, html } = await convertToHtml(file.name, Buffer.from(await file.arrayBuffer()));
    const doc = await prisma.document.create({
      data: { ownerId: user.id, title: title.slice(0, 200), content: html },
    });
    return NextResponse.json({ id: doc.id });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "Import failed" }, { status: 400 });
  }
}