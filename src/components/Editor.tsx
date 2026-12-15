"use client";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { useRef, useState } from "react";
import Link from "next/link";
import ShareDialog from "./ShareDialog";

type Props = {
  id: string;
  initialTitle: string;
  initialContent: string;
  role: "owner" | "editor" | "viewer";
};

export default function Editor({ id, initialTitle, initialContent, role }: Props) {
  const canEdit = role !== "viewer";
  const [title, setTitle] = useState(initialTitle);
  const [status, setStatus] = useState<"saved" | "saving" | "error">("saved");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pending = useRef<{ title?: string; content?: string }>({});

  function scheduleSave(data: { title?: string; content?: string }) {
    if (!canEdit) return;
    pending.current = { ...pending.current, ...data };
    setStatus("saving");
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(async () => {
      const body = pending.current;
      pending.current = {};
      const res = await fetch(`/api/documents/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      setStatus(res.ok ? "saved" : "error");
    }, 800);
  }

  const editor = useEditor({
    extensions: [StarterKit],
    content: initialContent,
    editable: canEdit,
    immediatelyRender: false,
    shouldRerenderOnTransaction: true,
    editorProps: { attributes: { class: "tiptap min-h-[60vh] outline-none" } },
    onUpdate: ({ editor }) => scheduleSave({ content: editor.getHTML() }),
  });

  const btn = (active: boolean) =>
    `rounded px-3 py-1 text-sm border ${active ? "bg-gray-900 text-white" : "hover:bg-gray-100"}`;

  return (
    <main className="mx-auto max-w-3xl p-6">
      <div className="flex items-center justify-between">
        <Link href="/" className="text-sm text-blue-600 hover:underline">← All documents</Link>
        <div className="flex items-center gap-3">
          <span className="text-xs text-gray-500">
            {role === "viewer" ? "View only" : status === "saving" ? "Saving…" : status === "error" ? "Save failed" : "Saved"}
          </span>
          {role === "owner" && <ShareDialog docId={id} />}
        </div>
      </div>

      <input
        value={title}
        disabled={!canEdit}
        onChange={(e) => {
          setTitle(e.target.value);
          if (e.target.value.trim()) scheduleSave({ title: e.target.value });
        }}
        className="mt-4 w-full border-b bg-transparent pb-2 text-3xl font-semibold outline-none"
        placeholder="Untitled document"
      />

      {canEdit && editor && (
        <div className="mt-4 flex flex-wrap gap-2">
          <button className={btn(editor.isActive("bold"))} onClick={() => editor.chain().focus().toggleBold().run()}>B</button>
          <button className={btn(editor.isActive("italic"))} onClick={() => editor.chain().focus().toggleItalic().run()}>I</button>
          <button className={btn(editor.isActive("underline"))} onClick={() => editor.chain().focus().toggleUnderline().run()}>U</button>
          <button className={btn(editor.isActive("heading", { level: 1 }))} onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}>H1</button>
          <button className={btn(editor.isActive("heading", { level: 2 }))} onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}>H2</button>
          <button className={btn(editor.isActive("bulletList"))} onClick={() => editor.chain().focus().toggleBulletList().run()}>• List</button>
          <button className={btn(editor.isActive("orderedList"))} onClick={() => editor.chain().focus().toggleOrderedList().run()}>1. List</button>
        </div>
      )}

      <div className="mt-4 rounded-lg border p-6">
        <EditorContent editor={editor} />
      </div>
    </main>
  );
}