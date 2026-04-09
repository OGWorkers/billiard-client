import Header from "@/ui/Header";

export default function HomePage() {
  return (
    <>
      <Header />
      <main className="page-shell">
        <h1 className="page-title">Главная</h1>
        <p className="page-subtitle">
          Премиальная экосистема бильярда: клубы, рейтинг игроков и профессиональная статистика.
        </p>
      </main>
    </>
  );
}
