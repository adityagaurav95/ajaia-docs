"use client";
import { useState } from "react";

type Share = { userId: string; name: string; email: string; role: "editor" | "viewer" };

export default function ShareDialog({ docId }: { docId: string }) {
  const [open, setOpen] = useState(false);
  const [shares, setShares] = useState<Share[]>([]);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<"editor" | "viewer">("viewer");
  const [msg, setMsg] = useState("");

  async function load() {
    const res = await fetch(`/api/documents/${docId}/share`);
    if (res.ok) setShares(await res.json());
  }

  async function openDialog() {
    setMsg("");
    setOpen(true);
    await load();
  }

  async function add(e: string, r: "editor" | "viewer") {
    setMsg("");
    const res = await fetch(`/api/documents/${docId}/share`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: e, role: r }),
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) setMsg(data?.error ?? `Failed (${res.status})`);
    else setEmail("");
    await load();
  }

  async function remove(userId: string) {
    await fetch(`/api/documents/${docId}/share`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId }),
    });
    await load();
  }

  return (
    <>
      <button onClick={openDialog} className="rounded-lg bg-blue-600 px-3 py-1.5 text-sm text-white hover:bg-blue-700">
        Share
      </button>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">Share document</h2>
              <button onClick={() => setOpen(false)} className="text-sm text-gray-500 hover:text-gray-900">Close</button>
            </div>

            <div className="mt-4 flex gap-2">
              <input
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                list="demo-users"
                placeholder="bob@example.com"
                className="flex-1 rounded border px-3 py-2 text-sm"
              />
              <datalist id="demo-users">
                <option value="alice@example.com" />
                <option value="bob@example.com" />
                <option value="carol@example.com" />
              </datalist>
              <select value={role} onChange={(e) => setRole(e.target.value as "editor" | "viewer")} className="rounded border px-2 text-sm">
                <option value="viewer">Viewer</option>
                <option value="editor">Editor</option>
              </select>
              <button onClick={() => add(email, role)} className="rounded bg-gray-900 px-3 text-sm text-white">Add</button>
            </div>
            {msg && <p className="mt-2 text-sm text-red-600">{msg}</p>}

            <ul className="mt-4 divide-y rounded border">
              {shares.length === 0 && <li className="p-3 text-sm text-gray-500">Not shared with anyone yet.</li>}
              {shares.map((s) => (
                <li key={s.userId} className="flex items-center justify-between p-3 text-sm">
                  <span>
                    {s.name} <span className="text-xs text-gray-500">{s.email}</span>
                  </span>
                  <span className="flex items-center gap-2">
                    <select
                      value={s.role}
                      onChange={(e) => add(s.email, e.target.value as "editor" | "viewer")}
                      className="rounded border px-1 py-0.5 text-xs"
                    >
                      <option value="viewer">Viewer</option>
                      <option value="editor">Editor</option>
                    </select>
                    <button onClick={() => remove(s.userId)} className="text-xs text-red-600 hover:underline">Remove</button>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </>
  );
}