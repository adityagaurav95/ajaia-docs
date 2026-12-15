import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";

const schema = z.object({
  title: z.string().max(200).optional(),
  content: z.string().optional(),
});

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const parsed = schema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });

  const doc = await prisma.document.create({
    data: {
      ownerId: user.id,
      title: parsed.data.title?.trim() || "Untitled document",
      content: parsed.data.content ?? "",
    },
  });
  return NextResponse.json({ id: doc.id });
}