"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export default function LoginPage() {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");

  async function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const form = new FormData(event.currentTarget);

    setPending(true);
    setMessage("");

    try {
      const { error } = await authClient.signIn.email({
        email: String(form.get("email")),
        password: String(form.get("password")),
      });

      if (error) {
        setMessage("Проверьте email и пароль");
      } else {
        router.push("/account");
      }
    } catch {
      setMessage("Не удалось отправить запрос");
    } finally {
      setPending(false);
    }
  }

  return (
    <main>
      <h1>Вход</h1>

      <section className="panel">
        <form onSubmit={login}>
          <label htmlFor="email">Email</label>
          <input id="email" name="email" type="email" required />

          <label htmlFor="password">Пароль</label>
          <input
            id="password"
            name="password"
            type="password"
            minLength={8}
            maxLength={128}
            required
          />

          <button type="submit" disabled={pending}>
            {pending ? "Отправка…" : "Войти"}
          </button>

          {message && <p className="message">{message}</p>}
        </form>

        <p>
          Нет аккаунта?{" "}
          <Link href="/register">Зарегистрироваться</Link>
        </p>

        <p>
          <Link href="/">← На главную</Link>
        </p>
      </section>
    </main>
  );
}