import { sql } from "@/lib/db";
import { auth } from "@/lib/auth";

export async function GET() {
  try {
    const categories = await sql`SELECT id, name FROM categories ORDER BY id`;
    return Response.json(categories);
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
  if (typeof body?.name !== "string" || !body.name.trim()) {
    return Response.json({ error: "Укажите название категории" }, { status: 400 });
  }
  try {
    const [category] = await sql`INSERT INTO categories (name) VALUES (${body.name.trim()}) RETURNING id, name`;
    return Response.json(category, { status: 201 });
  } catch (error) {
    console.error(error);
    return Response.json({ error: "Не удалось создать категорию" }, { status: 500 });
  }
}