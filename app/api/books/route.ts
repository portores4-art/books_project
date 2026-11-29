import { sql } from "@/lib/db";
import { auth } from "@/lib/auth";

export async function GET() {
  try {
    const books = await sql`SELECT id, title, description, category_id FROM books ORDER BY id`;
    return Response.json(books);
  } catch (error) {
    console.error(error);
    return Response.json({ error: "Ошибка базы данных" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const session = await auth.api.getSession({
    headers: request.headers,
    query: { disableCookieCache: true },
  });

  if (!session?.user) {
    return Response.json({ error: "Необходим вход в аккаунт" }, { status: 401 });
  }

  const role = (session.user as { role?: string }).role;
  if (role !== "ADMIN") {
    return Response.json({ error: "Недостаточно прав" }, { status: 403 });
  }

  let body: any;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Некорректный JSON" }, { status: 400 });
  }

  const title = body?.title;
  const description = body?.description ?? null;
  const categoryId = Number(body?.category_id);
  if (typeof title !== "string" || !title.trim()) {
    return Response.json({ error: "Укажите название книги" }, { status: 400 });
  }
  if (!Number.isInteger(categoryId) || categoryId < 1) {
    return Response.json({ error: "Укажите правильный category_id" }, { status: 400 });
  }
  if (description !== null && typeof description !== "string") {
    return Response.json({ error: "Описание должно быть строкой" }, { status: 400 });
  }

  try {
    const [book] = await sql`
      INSERT INTO books (title, description, category_id)
      VALUES (${title.trim()}, ${description}, ${categoryId})
      RETURNING id, title, description, category_id
    `;
    return Response.json(book, { status: 201 });
  } catch (error) {
    console.error(error);
    return Response.json({ error: "Не удалось создать книгу. Проверьте category_id" }, { status: 400 });
  }
}