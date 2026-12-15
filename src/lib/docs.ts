import { prisma } from "./prisma";
import { getAccess } from "./access";

export async function loadDoc(id: string, userId: string) {
  const doc = await prisma.document.findUnique({
    where: { id },
    include: { shares: true },
  });
  if (!doc) return { doc: null, role: "none" as const };
  return { doc, role: getAccess(userId, doc) };
}