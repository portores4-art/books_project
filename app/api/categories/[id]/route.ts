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
    const [category] = await sql`SELECT id, name FROM categories WHERE id = ${id}`;
    if (!category) return Response.json({ error: "Категория не найдена" }, { status: 404 });
    return Response.json(category);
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
  try { body = await request.json(); } catch { return Response.json({ error: "Некорректный JSON" }, { status: 400 }); }
  if (typeof body?.name !== "string" || !body.name.trim()) return Response.json({ error: "Укажите название категории" }, { status: 400 });
  try {
    const [category] = await sql`UPDATE categories SET name = ${body.name.trim()} WHERE id = ${id} RETURNING id, name`;
    if (!category) return Response.json({ error: "Категория не найдена" }, { status: 404 });
    return Response.json({ message: "Категория обновлена", category });
  } catch (error) { console.error(error); return Response.json({ error: "Ошибка базы данных" }, { status: 500 }); }
}

export async function DELETE(request: Request, context: Context) {
  const denied = await checkAdmin(request);
  if (denied) return denied;

  const id = await getId(context);
  if (!id) return Response.json({ error: "Неверный ID" }, { status: 400 });
  try {
    const [category] = await sql`DELETE FROM categories WHERE id = ${id} RETURNING id`;
    if (!category) return Response.json({ error: "Категория не найдена" }, { status: 404 });
    return new Response(null, { status: 204 });
  } catch (error) { console.error(error); return Response.json({ error: "Не удалось удалить категорию. Возможно, в ней ещё есть книги" }, { status: 400 }); }
}