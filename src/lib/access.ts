export type Role = "owner" | "editor" | "viewer" | "none";

type DocForAccess = {
  ownerId: string;
  shares: { userId: string; role: string }[];
};

export function getAccess(userId: string, doc: DocForAccess): Role {
  if (doc.ownerId === userId) return "owner";
  const share = doc.shares.find((s) => s.userId === userId);
  if (!share) return "none";
  return share.role === "editor" ? "editor" : "viewer";
}

export const canView = (r: Role) => r !== "none";
export const canEdit = (r: Role) => r === "owner" || r === "editor";
export const canShare = (r: Role) => r === "owner";