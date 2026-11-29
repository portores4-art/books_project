import { auth } from "@/lib/auth";

export async function GET(request: Request) {
  const session = await auth.api.getSession({
    headers: request.headers,
  });

  if (!session) {
    return Response.json(
      { error: "Нужен вход" },
      { status: 401 }
    );
  }

  return Response.json({
    id: session.user.id,
    name: session.user.name,
  });
}