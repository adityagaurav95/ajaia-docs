"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

const USERS = [
  { email: "alice@example.com", name: "Alice" },
  { email: "bob@example.com", name: "Bob" },
  { email: "carol@example.com", name: "Carol" },
];

export default function LoginPage() {
  const router = useRouter();
  const [error, setError] = useState("");

  async function login(email: string) {
    setError("");
    try {
      const res = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (res.ok) {
        router.push("/");
        router.refresh();
      } else {
        const data = await res.json().catch(() => null);
        setError(data?.error ?? `Login failed (status ${res.status})`);
      }
    } catch {
      setError("Could not reach the server");
    }
  }

  return (
    <main className="mx-auto mt-24 max-w-md rounded-xl border p-8 shadow-sm">
      <h1 className="text-2xl font-semibold">Ajaia Docs</h1>
      <p className="mt-2 text-sm text-gray-600">
        Demo login: pick a seeded user. Use two accounts to try sharing.
      </p>
      <div className="mt-6 space-y-3">
        {USERS.map((u) => (
          <button
            key={u.email}
            onClick={() => login(u.email)}
            className="w-full rounded-lg border px-4 py-3 text-left hover:bg-gray-50"
          >
            <div className="font-medium">{u.name}</div>
            <div className="text-xs text-gray-500">{u.email}</div>
          </button>
        ))}
      </div>
      {error && <p className="mt-4 text-sm text-red-600">{error}</p>}
    </main>
  );
}