import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";
import { loadDoc } from "@/lib/docs";
import { canShare } from "@/lib/access";

type Ctx = { params: Promise<{ id: string }> };

async function authorize(id: string) {
  const user = await getCurrentUser();
  if (!user) return { error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
  const { doc, role } = await loadDoc(id, user.id);
  if (!doc || role === "none") {
    return { error: NextResponse.json({ error: "Not found" }, { status: 404 }) };
  }
  if (!canShare(role)) {
    return { error: NextResponse.json({ error: "Only the owner can manage sharing" }, { status: 403 }) };
  }
  return { user, doc };
}

export async function GET(_req: Request, { params }: Ctx) {
  const { id } = await params;
  const a = await authorize(id);
  if ("error" in a) return a.error;
  const shares = await prisma.documentShare.findMany({
    where: { documentId: id },
    include: { user: true },
  });
  return NextResponse.json(
    shares.map((s) => ({ userId: s.userId, name: s.user.name, email: s.user.email, role: s.role }))
  );
}

const addSchema = z.object({
  email: z.string().email(),
  role: z.enum(["editor", "viewer"]),
});

export async function POST(req: Request, { params }: Ctx) {
  const { id } = await params;
  const a = await authorize(id);
  if ("error" in a) return a.error;

  const parsed = addSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Valid email and role required" }, { status: 400 });

  const target = await prisma.user.findUnique({ where: { email: parsed.data.email } });
  if (!target) return NextResponse.json({ error: "No user with that email" }, { status: 404 });
  if (target.id === a.user.id) return NextResponse.json({ error: "You already own this document" }, { status: 400 });

  await prisma.documentShare.upsert({
    where: { documentId_userId: { documentId: id, userId: target.id } },
    update: { role: parsed.data.role },
    create: { documentId: id, userId: target.id, role: parsed.data.role },
  });
  return NextResponse.json({ ok: true });
}

const removeSchema = z.object({ userId: z.string() });

export async function DELETE(req: Request, { params }: Ctx) {
  const { id } = await params;
  const a = await authorize(id);
  if ("error" in a) return a.error;

  const parsed = removeSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "userId required" }, { status: 400 });

  await prisma.documentShare.deleteMany({ where: { documentId: id, userId: parsed.data.userId } });
  return NextResponse.json({ ok: true });
}