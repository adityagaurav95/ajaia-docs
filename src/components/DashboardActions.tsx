"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export function NewDocButton() {
  const router = useRouter();
  async function create() {
    const res = await fetch("/api/documents", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });
    if (res.ok) router.push(`/docs/${(await res.json()).id}`);
  }
  return (
    <button onClick={create} className="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700">
      + New document
    </button>
  );
}

export function ImportButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function onChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setBusy(true);
    setError("");
    const form = new FormData();
    form.append("file", file);
    const res = await fetch("/api/import", { method: "POST", body: form });
    const data = await res.json().catch(() => null);
    setBusy(false);
    if (res.ok) router.push(`/docs/${data.id}`);
    else setError(data?.error ?? `Import failed (${res.status})`);
  }

  return (
    <div>
      <label className="inline-block cursor-pointer rounded-lg border px-4 py-2 hover:bg-gray-50">
        {busy ? "Importing…" : "Import file (.txt, .md, .docx)"}
        <input type="file" accept=".txt,.md,.docx" className="hidden" onChange={onChange} />
      </label>
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
    </div>
  );
}

export function LogoutButton() {
  const router = useRouter();
  async function logout() {
    await fetch("/api/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }
  return (
    <button onClick={logout} className="rounded-lg border px-3 py-2 text-sm hover:bg-gray-50">
      Log out
    </button>
  );
}