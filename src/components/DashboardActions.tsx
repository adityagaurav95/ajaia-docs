"use client";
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