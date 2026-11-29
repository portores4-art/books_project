import postgres from "postgres";

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error("Не задан DATABASE_URL. Создайте файл .env по примеру .env.example");
}

export const sql = postgres(databaseUrl);
