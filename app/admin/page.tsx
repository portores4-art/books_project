import Link from "next/link";

export default function AdminHomePage() {
  return (
    <div>
      <h1>Панель администратора</h1>
      <p>Выберите раздел для управления данными каталога:</p>
      <ul>
        <li>
          <Link href="/admin/books">Управление книгами</Link>
        </li>
        <li>
          <Link href="/admin/categories">Управление категориями</Link>
        </li>
      </ul>
    </div>
  );
}