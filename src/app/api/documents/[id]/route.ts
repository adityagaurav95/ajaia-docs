import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";
import { loadDoc } from "@/lib/docs";
import { canView, canEdit } from "@/lib/access";

type Ctx = { params: Promise<{ id: string }> };

const patchSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  content: z.string().optional(),
});

export async function GET(_req: Request, { params }: Ctx) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const { doc, role } = await loadDoc(id, user.id);
  if (!doc || !canView(role)) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ id: doc.id, title: doc.title, content: doc.content, role });
}

export async function PATCH(req: Request, { params }: Ctx) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const { doc, role } = await loadDoc(id, user.id);
  if (!doc || !canView(role)) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (!canEdit(role)) return NextResponse.json({ error: "Read-only" }, { status: 403 });

  const parsed = patchSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });

  const updated = await prisma.document.update({ where: { id }, data: parsed.data });
  return NextResponse.json({ ok: true, updatedAt: updated.updatedAt });
}

export async function DELETE(_req: Request, { params }: Ctx) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const { doc, role } = await loadDoc(id, user.id);
  if (!doc || !canView(role)) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (role !== "owner") return NextResponse.json({ error: "Only the owner can delete" }, { status: 403 });

  await prisma.document.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}