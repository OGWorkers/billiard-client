"use client";

type AuthRequiredStateProps = {
  initialized: boolean;
};

export default function AuthRequiredState({ initialized }: AuthRequiredStateProps) {
  return (
    <main className="page-shell">
      <div className="page-shell__wrap max-w w-full">
        <p className="status-text">{initialized ? "Перенаправление…" : "Проверка авторизации…"}</p>
      </div>
    </main>
  );
}
