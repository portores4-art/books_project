"use client";
import Link from "next/link";
import { useEffect, useState } from "react";

type Category = { id: number; name: string };

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [message, setMessage] = useState("Загрузка категорий...");

  async function loadCategories() {
    try {
      const response = await fetch("/api/categories");
      if (!response.ok) throw new Error();
      setCategories(await response.json());
      setMessage("");
    } catch {
      setMessage("Не удалось загрузить категории.");
    }
  }

  useEffect(() => {
    loadCategories();
  }, []);

  return (
    <main>
      <h1>Категории книг</h1>
      <p className="page-links"><Link href="/">← На главную</Link> · <Link href="/books">К каталогу книг</Link></p>
      {message && <p className="message">{message}</p>}
      <section className="panel">
        <h2>Список категорий</h2>
        {categories.length === 0 && !message ? (
          <p>Пока категорий нет.</p>
        ) : (
          <ul className="category-list">
            {categories.map((category) => (
              <li key={category.id}>{category.name}</li>
            ))}
          </ul>
        )}
        <button className="secondary" onClick={loadCategories}>Обновить список</button>
      </section>
    </main>
  );
}
