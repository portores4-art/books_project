"use client";

import { useEffect, useState } from "react";

type Book = {
  id: number;
  title: string;
  description: string | null;
  category_id: number;
};

export default function AdminBooksPage() {
  const [books, setBooks] = useState<Book[]>([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState("1");
  const [editId, setEditId] = useState<number | null>(null);
  const [error, setError] = useState("");

  async function getBooks() {
    setError("");
    const res = await fetch("/api/books");
    const data = await res.json();
    if (!res.ok) return setError(data.error || "Ошибка загрузки");
    setBooks(data);
  }

  useEffect(() => {
    getBooks();
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const url = editId ? `/api/books/${editId}` : "/api/books";
    const method = editId ? "PUT" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        description: description || null,
        category_id: Number(categoryId),
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) return setError(data.error || "Ошибка сохранения");

    setTitle("");
    setDescription("");
    setCategoryId("1");
    setEditId(null);
    getBooks();
  }

  async function deleteBook(id: number) {
    setError("");
    const res = await fetch(`/api/books/${id}`, { method: "DELETE" });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      return setError(data.error || "Ошибка удаления");
    }
    getBooks();
  }

  return (
    <div>
      <h1>Книги</h1>
      {error && <p style={{ color: "red" }}>{error}</p>}

      <form onSubmit={handleSubmit}>
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Название" />
        <input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Описание" />
        <input type="number" value={categoryId} onChange={(e) => setCategoryId(e.target.value)} placeholder="ID категории" />
        <button type="submit">{editId ? "Сохранить" : "Создать"}</button>
        {editId && (
          <button type="button" onClick={() => { setEditId(null); setTitle(""); setDescription(""); }}>
            Отмена
          </button>
        )}
      </form>

      <ul>
        {books.map((b) => (
          <li key={b.id}>
            {b.id}. {b.title} — {b.description || "без описания"} (категория {b.category_id}){" "}
            <button type="button" onClick={() => { setEditId(b.id); setTitle(b.title); setDescription(b.description || ""); setCategoryId(String(b.category_id)); }}>
              Изменить
            </button>
            <button type="button" onClick={() => deleteBook(b.id)}>Удалить</button>
          </li>
        ))}
      </ul>
    </div>
  );
}