import { sql } from "@/lib/db";
import { auth } from "@/lib/auth";

type Context = { params: Promise<{ id: string }> };

async function getId(context: Context) {
  const { id } = await context.params;
  const numberId = Number(id);
  return Number.isInteger(numberId) && numberId > 0 ? numberId : null;
}

async function checkAdmin(request: Request) {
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

  return null;
}

export async function GET(_request: Request, context: Context) {
  const id = await getId(context);
  if (!id) return Response.json({ error: "Неверный ID" }, { status: 400 });
  try {
    const [book] = await sql`SELECT id, title, description, category_id FROM books WHERE id = ${id}`;
    if (!book) return Response.json({ error: "Книга не найдена" }, { status: 404 });
    return Response.json(book);
  } catch (error) {
    console.error(error);
    return Response.json({ error: "Ошибка базы данных" }, { status: 500 });
  }
}

export async function PUT(request: Request, context: Context) {
  const denied = await checkAdmin(request);
  if (denied) return denied;

  const id = await getId(context);
  if (!id) return Response.json({ error: "Неверный ID" }, { status: 400 });
  let body: any;
  try { body = await request.json(); }
  catch { return Response.json({ error: "Некорректный JSON" }, { status: 400 }); }
  const title = body?.title;
  const description = body?.description ?? null;
  const categoryId = Number(body?.category_id);
  if (typeof title !== "string" || !title.trim()) return Response.json({ error: "Укажите название книги" }, { status: 400 });
  if (!Number.isInteger(categoryId) || categoryId < 1) return Response.json({ error: "Укажите правильный category_id" }, { status: 400 });
  if (description !== null && typeof description !== "string") return Response.json({ error: "Описание должно быть строкой" }, { status: 400 });
  try {
    const [book] = await sql`
      UPDATE books SET title = ${title.trim()}, description = ${description}, category_id = ${categoryId}
      WHERE id = ${id}
      RETURNING id, title, description, category_id
    `;
    if (!book) return Response.json({ error: "Книга не найдена" }, { status: 404 });
    return Response.json({ message: "Книга обновлена", book });
  } catch (error) {
    console.error(error);
    return Response.json({ error: "Не удалось обновить книгу. Проверьте category_id" }, { status: 400 });
  }
}

export async function DELETE(request: Request, context: Context) {
  const denied = await checkAdmin(request);
  if (denied) return denied;

  const id = await getId(context);
  if (!id) return Response.json({ error: "Неверный ID" }, { status: 400 });
  try {
    const [book] = await sql`DELETE FROM books WHERE id = ${id} RETURNING id`;
    if (!book) return Response.json({ error: "Книга не найдена" }, { status: 404 });
    return new Response(null, { status: 204 });
  } catch (error) {
    console.error(error);
    return Response.json({ error: "Ошибка базы данных" }, { status: 500 });
  }
}