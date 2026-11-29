import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth.api.getSession({
    headers: await headers(),
    query: { disableCookieCache: true },
  });

  if (!session?.user) {
    redirect("/login");
  }

  const role = (session.user as { role?: string }).role;
  if (role !== "ADMIN") {
    redirect("/");
  }

  return (
    <div>
      <nav style={{ display: "flex", gap: "16px", padding: "12px", borderBottom: "1px solid #ccc" }}>
        <Link href="/admin">Админка</Link>
        <Link href="/admin/books">Книги</Link>
        <Link href="/admin/categories">Категории</Link>
        <Link href="/">На сайт</Link>
      </nav>
      <main style={{ padding: "16px" }}>{children}</main>
    </div>
  );
}