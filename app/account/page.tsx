"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export default function AccountPage() {
  const router = useRouter();

  const {
    data: session,
    isPending,
    error,
  } = authClient.useSession();

  if (isPending) {
    return (
      <main>
        <p>Загрузка…</p>
      </main>
    );
  }

  if (error) {
    return (
      <main>
        <p>Не удалось загрузить профиль</p>
      </main>
    );
  }

  if (!session) {
    return (
      <main>
        <h1>Профиль</h1>

        <section className="panel">
          <p>Вы не вошли в аккаунт.</p>

          <p>
            <Link href="/login">Войти</Link>
          </p>

          <p>
            <Link href="/register">Зарегистрироваться</Link>
          </p>
        </section>
      </main>
    );
  }

  async function logout() {
    await authClient.signOut();
    router.refresh();
  }

  return (
    <main>
      <h1>Профиль</h1>

      <section className="panel">
        <p>
          Вы вошли как: <strong>{session.user.name}</strong>
        </p>

        <button onClick={logout}>Выйти</button>

        <p>
          <Link href="/">← На главную</Link>
        </p>
      </section>
    </main>
  );
}