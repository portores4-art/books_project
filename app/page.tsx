import Link from "next/link";

export default function Home() {
  return (
    <main>
      <h1>Каталог книг</h1>
      <p>Небольшой каталог для просмотра книг и их категорий.</p>

      <section className="panel">
        <h2>Книги</h2>
        <p>Посмотреть список книг и краткие описания.</p>
        <Link href="/books">Перейти к книгам →</Link>
      </section>

      <section className="panel">
        <h2>Категории</h2>
        <p>Посмотреть, как книги распределены по разделам.</p>
        <Link href="/categories">Перейти к категориям →</Link>
      </section>
      <p className="page-links"><Link href="/login">Вход</Link> · <Link href="/register">Регистрация</Link></p>
    </main>
  );
}
