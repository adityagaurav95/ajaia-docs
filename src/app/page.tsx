import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { NewDocButton, ImportButton, LogoutButton } from "@/components/DashboardActions";

export default async function Home() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const owned = await prisma.document.findMany({
    where: { ownerId: user.id },
    orderBy: { updatedAt: "desc" },
  });
  const shared = await prisma.document.findMany({
    where: { shares: { some: { userId: user.id } } },
    include: { owner: true, shares: { where: { userId: user.id } } },
    orderBy: { updatedAt: "desc" },
  });

  return (
    <main className="mx-auto w-full max-w-3xl p-8">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Ajaia Docs</h1>
        <div className="flex items-center gap-3">
          <span className="text-sm text-gray-600">{user.name}</span>
          <LogoutButton />
        </div>
      </header>

      <div className="mt-6 flex flex-wrap items-start gap-3">
        <NewDocButton />
        <ImportButton />
      </div>

      <h2 className="mt-8 text-lg font-medium">My documents</h2>
      <ul className="mt-2 divide-y rounded-lg border">
        {owned.length === 0 && <li className="p-4 text-sm text-gray-500">No documents yet.</li>}
        {owned.map((d) => (
          <li key={d.id}>
            <Link href={`/docs/${d.id}`} className="flex justify-between p-4 hover:bg-gray-50">
              <span>{d.title}</span>
              <span className="text-xs text-gray-500">{d.updatedAt.toLocaleDateString()}</span>
            </Link>
          </li>
        ))}
      </ul>

      <h2 className="mt-8 text-lg font-medium">Shared with me</h2>
      <ul className="mt-2 divide-y rounded-lg border">
        {shared.length === 0 && <li className="p-4 text-sm text-gray-500">Nothing shared with you.</li>}
        {shared.map((d) => (
          <li key={d.id}>
            <Link href={`/docs/${d.id}`} className="flex justify-between p-4 hover:bg-gray-50">
              <span>
                {d.title}
                <span className="ml-2 text-xs text-gray-500">by {d.owner.name}</span>
              </span>
              <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs">{d.shares[0]?.role}</span>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}