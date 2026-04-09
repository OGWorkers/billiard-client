import Header from "@/ui/Header";

export default function AboutPage() {
  return (
    <>
      <Header />
      <main className="page-shell">
        <h1 className="page-title">О нас</h1>
        <p className="page-subtitle">
          Мы объединяем лучшие бильярдные клубы и формируем прозрачный рейтинг игроков.
        </p>
      </main>
    </>
  );
}
