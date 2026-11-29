"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export default function RegisterPage() {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");

  async function register(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const form = new FormData(event.currentTarget);

    setPending(true);
    setMessage("");

    try {
      const { error } = await authClient.signUp.email({
        name: String(form.get("name")),
        email: String(form.get("email")),
        password: String(form.get("password")),
      });

      if (error) {
        setMessage("Не удалось создать аккаунт. Возможно, такой email уже используется.");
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
      <h1>Регистрация</h1>

      <section className="panel">
        <form onSubmit={register}>
          <label htmlFor="name">Имя</label>
          <input id="name" name="name" required />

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
            {pending ? "Отправка…" : "Зарегистрироваться"}
          </button>

          {message && <p className="message">{message}</p>}
        </form>

        <p>
          Уже есть аккаунт?{" "}
          <Link href="/login">Войти</Link>
        </p>

        <p>
          <Link href="/">← На главную</Link>
        </p>
      </section>
    </main>
  );
}