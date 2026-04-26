"use client";

import "@/styles/admin/AdminUsers.css";

import { useEffect, useMemo, useState } from "react";
import { userService } from "@/services/userService";
import LoadingSkeleton from "@/components/feedback/LoadingSkeleton";
import Input from "@/components/form/InputComponent";
import Pagination from "@/components/page/Pagination";
import type { User } from "@/types/user";
import Image from "next/image";

const PAGE_SIZE = 20;

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    userService
      .getAll()
      .then((data) => {
        if (!cancelled) setUsers(data);
      })
      .catch(() => {
        if (!cancelled) setError("Не удалось загрузить пользователей.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return users;
    return users.filter((u) =>
      [u.lastName, u.firstName, u.middleName, u.email]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(q),
    );
  }, [users, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));

  const currentPage = useMemo(() => {
    const clamped = Math.min(page, totalPages);
    return filtered.slice((clamped - 1) * PAGE_SIZE, clamped * PAGE_SIZE);
  }, [filtered, page, totalPages]);

  const handleSearch = (value: string) => {
    setSearchQuery(value);
    setPage(1);
  };

  return (
    <section className="admin-users">
      <div className="admin-users__heading dashboard-section__header">
        <h1 className="dashboard-section__title">Пользователи</h1>
        <p className="dashboard-section__subtitle">
          Просматривайте всех зарегистрированных пользователей и ищите по имени
          или email.
        </p>
      </div>

      <div className="admin-users__panel">
        <div className="admin-users__toolbar">
          <Input
            variant="theme-search"
            value={searchQuery}
            onChange={handleSearch}
            placeholder="Поиск по имени или email"
            className="admin-users__search"
          />

          <p className="admin-users__counter" aria-live="polite">
            {loading
              ? "Загрузка пользователей..."
              : `Найдено: ${filtered.length} из ${users.length}`}
          </p>
        </div>

        {loading ? (
          <div
            className="admin-users__skeletons"
            aria-label="Загрузка пользователей"
          >
            {Array.from({ length: 6 }).map((_, i) => (
              <LoadingSkeleton
                key={i}
                lines={1}
                className="admin-users__skeleton"
              />
            ))}
          </div>
        ) : error ? (
          <p className="admin-users__status admin-users__status--error">
            {error}
          </p>
        ) : currentPage.length > 0 ? (
          <>
            <table className="admin-users__table">
              <thead className="admin-users__thead">
                <tr>
                  <th>Пользователь</th>
                  <th className="admin-users__col--email">Email</th>
                  <th className="admin-users__col--city">Город</th>
                  <th>Тип</th>
                  <th className="admin-users__col--rating">Рейтинг</th>
                  <th className="admin-users__col--matches">Матчи</th>
                </tr>
              </thead>
              <tbody>
                {currentPage.map((user) => {
                  const fullName = [
                    user.lastName,
                    user.firstName,
                    user.middleName,
                  ]
                    .filter(Boolean)
                    .join(" ");
                  const avatarSrc =
                    user.photoUrl ||
                    `https://picsum.photos/seed/avatar-${user.id}/64/64`;

                  return (
                    <tr key={user.id} className="admin-users__row">
                      <td>
                        <div className="admin-users__name">
                          <div className="admin-users__avatar">
                            <Image
                              src={avatarSrc}
                              alt={fullName}
                              width={32}
                              height={32}
                            />
                          </div>
                          <div>
                            <p className="admin-users__fullname">{fullName}</p>
                            <p className="admin-users__muted">#{user.id}</p>
                          </div>
                        </div>
                      </td>
                      <td className="admin-users__col--email admin-users__muted">
                        {user.email}
                      </td>
                      <td className="admin-users__col--city admin-users__muted">
                        {[user.city, user.country].filter(Boolean).join(", ") ||
                          "—"}
                      </td>
                      <td>
                        <span
                          className={`admin-users__badge admin-users__badge--${user.type}`}
                        >
                          {user.type === "juridical" ? "Юр. лицо" : "Физ. лицо"}
                        </span>
                      </td>
                      <td className="admin-users__col--rating admin-users__muted">
                        {user.rating ?? "—"}
                      </td>
                      <td className="admin-users__col--matches admin-users__muted">
                        {user.matches ?? "—"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            {totalPages > 1 && (
              <Pagination
                page={Math.min(page, totalPages)}
                totalPages={totalPages}
                onPageChange={setPage}
                customClass="admin-users__pagination"
                ariaLabel="Пагинация пользователей"
              />
            )}
          </>
        ) : (
          <p className="admin-users__status">
            {searchQuery.trim()
              ? "По вашему запросу пользователи не найдены."
              : "Пользователи пока не зарегистрированы."}
          </p>
        )}
      </div>
    </section>
  );
}
