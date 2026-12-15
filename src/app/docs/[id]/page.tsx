import { notFound, redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import { loadDoc } from "@/lib/docs";
import Editor from "@/components/Editor";

export default async function DocPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const { id } = await params;
  const { doc, role } = await loadDoc(id, user.id);
  if (!doc || role === "none") notFound();

  return (
    <Editor id={doc.id} initialTitle={doc.title} initialContent={doc.content} role={role} />
  );
}