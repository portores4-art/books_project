"use client";
import Link from "next/link";
import { useEffect, useState } from "react";

type Category = { id: number; name: string };
type Book = { id: number; title: string; description: string | null; category_id: number };

export default function BooksPage() {
  const [books, setBooks] = useState<Book[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [message, setMessage] = useState("Загрузка данных...");

  async function loadData() {
    try {
      const [booksResponse, categoriesResponse] = await Promise.all([
        fetch("/api/books"),
        fetch("/api/categories"),
      ]);
      if (!booksResponse.ok || !categoriesResponse.ok) throw new Error();
      setBooks(await booksResponse.json());
      setCategories(await categoriesResponse.json());
      setMessage("");
    } catch {
      setMessage("Не удалось загрузить данные. Проверьте подключение к PostgreSQL.");
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  function categoryName(id: number) {
    return categories.find((category) => category.id === id)?.name || `Категория ${id}`;
  }

  return (
    <main>
      <h1>Каталог книг</h1>
      <p className="page-links"><Link href="/">← На главную</Link> · <Link href="/categories">Категории</Link></p>
      {message && <p className="message">{message}</p>}
      <section className="panel">
        <h2>Список книг</h2>
        {books.length === 0 && !message ? (
          <p>Пока книг нет.</p>
        ) : (
          books.map((book) => (
            <article className="book" key={book.id}>
              <strong>{book.title}</strong>
              <p className="book-details">{categoryName(book.category_id)}</p>
              {book.description && <p>{book.description}</p>}
            </article>
          ))
        )}
        <button className="secondary" onClick={loadData}>Обновить список</button>
      </section>
    </main>
  );
}
