"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import AppImage from "@/components/media/AppImage";
import { toApiAssetUrl } from "@/lib/apiAsset";
import { userService } from "@/services/userService";
import type { ManagerInviteCandidate } from "@/types/managerInvitation";
import "@/styles/club/JuridicalManagerInviteField.css";

function formatUserLabel(u: ManagerInviteCandidate): string {
  return [u.lastName, u.firstName].filter(Boolean).join(" ").trim() || `Пользователь #${u.id}`;
}

function accountTypeLabel(type: ManagerInviteCandidate["accountType"]): string {
  return type === "juridical" ? "Юридическое лицо" : "Физическое лицо";
}

type Props = {
  excludedUserIds: ReadonlySet<number>;
  value: ManagerInviteCandidate | null;
  onChange: (user: ManagerInviteCandidate | null) => void;
  disabled?: boolean;
};

export default function JuridicalManagerInviteField({
  excludedUserIds,
  value,
  onChange,
  disabled = false,
}: Props) {
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [results, setResults] = useState<ManagerInviteCandidate[]>([]);
  const [loading, setLoading] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const t = window.setTimeout(() => setDebouncedQuery(query.trim()), 320);
    return () => window.clearTimeout(t);
  }, [query]);

  useEffect(() => {
    if (value != null) return;
    if (!debouncedQuery) return;

    let cancelled = false;
    const run = () => {
      if (cancelled) return;
      setLoading(true);
      userService
        .searchClubManagerCandidates(debouncedQuery)
        .then((rows) => {
          if (cancelled) return;
          const filtered = rows.filter((u) => !excludedUserIds.has(u.id));
          setResults(filtered);
        })
        .catch(() => {
          if (!cancelled) setResults([]);
        })
        .finally(() => {
          if (!cancelled) setLoading(false);
        });
    };
    void Promise.resolve().then(run);

    return () => {
      cancelled = true;
    };
  }, [debouncedQuery, excludedUserIds, value]);

  const visibleResults = debouncedQuery ? results : [];
  const visibleLoading = Boolean(debouncedQuery && loading);

  useEffect(() => {
    const onDocDown = (ev: MouseEvent) => {
      const el = rootRef.current;
      if (!el?.contains(ev.target as Node)) setMenuOpen(false);
    };
    document.addEventListener("mousedown", onDocDown);
    return () => document.removeEventListener("mousedown", onDocDown);
  }, []);

  const handlePick = useCallback(
    (user: ManagerInviteCandidate) => {
      onChange(user);
      setQuery("");
      setDebouncedQuery("");
      setResults([]);
      setMenuOpen(false);
    },
    [onChange],
  );

  if (value != null) {
    const photo = value.photoUrl?.trim();
    return (
      <div className="juridical-invite">
        <div className="juridical-invite__selected">
          {photo ? (
            <AppImage
              src={toApiAssetUrl(photo)}
              alt={formatUserLabel(value)}
              width={36}
              height={36}
              className="juridical-invite__selected-avatar"
            />
          ) : (
            <AppImage
              src={`https://picsum.photos/seed/jur-${value.id}/72/72`}
              alt={formatUserLabel(value)}
              width={36}
              height={36}
              className="juridical-invite__selected-avatar"
            />
          )}
          <span className="juridical-invite__selected-name">{formatUserLabel(value)}</span>
          <button
            type="button"
            className="juridical-invite__change"
            disabled={disabled}
            onClick={() => onChange(null)}
          >
            Изменить
          </button>
        </div>
        <p className="juridical-invite__input-hint">
          Будет отправлено приглашение стать руководителем клуба.
        </p>
      </div>
    );
  }

  const showDropdown = menuOpen && debouncedQuery.length > 0 && !disabled;

  return (
    <div className="juridical-invite" ref={rootRef}>
      <div className="juridical-invite__input-wrap">
        <input
          type="text"
          enterKeyHint="search"
          autoComplete="off"
          className="juridical-invite__input"
          placeholder="Имя или фамилия…"
          value={query}
          disabled={disabled}
          onChange={(e) => {
            setQuery(e.target.value);
            setMenuOpen(true);
          }}
          onFocus={() => setMenuOpen(true)}
        />
        {showDropdown ? (
          <div className="juridical-invite__menu" role="listbox">
            {visibleLoading ? (
              <div className="juridical-invite__loading">Поиск…</div>
            ) : visibleResults.length === 0 ? (
              <div className="juridical-invite__empty">
                Никого не нашли или все уже в клубе / приглашены.
              </div>
            ) : (
              visibleResults.map((u) => {
                const photo = u.photoUrl?.trim();
                return (
                  <button
                    key={u.id}
                    type="button"
                    role="option"
                    aria-selected={false}
                    className="juridical-invite__option"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => handlePick(u)}
                  >
                    {photo ? (
                      <AppImage
                        src={toApiAssetUrl(photo)}
                        alt={formatUserLabel(u)}
                        width={40}
                        height={40}
                        className="juridical-invite__option-avatar"
                      />
                    ) : (
                      <AppImage
                        src={`https://picsum.photos/seed/jur-${u.id}/80/80`}
                        alt={formatUserLabel(u)}
                        width={40}
                        height={40}
                        className="juridical-invite__option-avatar"
                      />
                    )}
                    <span className="juridical-invite__option-text">
                      <span className="juridical-invite__option-name">{formatUserLabel(u)}</span>
                      <span className="juridical-invite__option-meta">{accountTypeLabel(u.accountType)}</span>
                    </span>
                  </button>
                );
              })
            )}
          </div>
        ) : null}
      </div>
      <p className="juridical-invite__input-hint">
        Можно пригласить физическое или юридическое лицо.
      </p>
    </div>
  );
}
