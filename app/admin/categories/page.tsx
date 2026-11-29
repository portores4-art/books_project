"use client";

import { useEffect, useState } from "react";

type Category = {
  id: number;
  name: string;
};

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [name, setName] = useState("");
  const [editId, setEditId] = useState<number | null>(null);
  const [editName, setEditName] = useState("");
  const [error, setError] = useState("");

  async function getCategories() {
    setError("");
    const res = await fetch("/api/categories");
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Ошибка загрузки");
      return;
    }
    setCategories(data);
  }

  useEffect(() => {
    getCategories();
  }, []);

  async function addCategory(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const res = await fetch("/api/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(data.error || "Ошибка создания");
      return;
    }
    setName("");
    getCategories();
  }

  async function saveCategory(id: number) {
    setError("");
    const res = await fetch(`/api/categories/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: editName }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(data.error || "Ошибка обновления");
      return;
    }
    setEditId(null);
    getCategories();
  }

  async function deleteCategory(id: number) {
    setError("");
    const res = await fetch(`/api/categories/${id}`, {
      method: "DELETE",
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error || "Ошибка удаления");
      return;
    }
    getCategories();
  }

  return (
    <div>
      <h1>Категории</h1>
      {error && <p style={{ color: "red" }}>{error}</p>}

      <form onSubmit={addCategory}>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Новая категория"
        />
        <button type="submit">Создать</button>
      </form>

      <ul>
        {categories.map((c) => (
          <li key={c.id}>
            {editId === c.id ? (
              <>
                <input value={editName} onChange={(e) => setEditName(e.target.value)} />
                <button type="button" onClick={() => saveCategory(c.id)}>
                  Сохранить
                </button>
                <button type="button" onClick={() => setEditId(null)}>
                  Отмена
                </button>
              </>
            ) : (
              <>
                {c.id}. {c.name}{" "}
                <button
                  type="button"
                  onClick={() => {
                    setEditId(c.id);
                    setEditName(c.name);
                  }}
                >
                  Изменить
                </button>
                <button type="button" onClick={() => deleteCategory(c.id)}>
                  Удалить
                </button>
              </>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}