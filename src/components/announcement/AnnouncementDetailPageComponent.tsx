"use client";

import Image from "next/image";
import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useParams } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  Clock3,
  MapPin,
  Megaphone,
  MessageCircle,
  MoreHorizontal,
  Pencil,
  Phone,
  Ruler,
  ShieldCheck,
  Tag,
  Trash2,
  Trophy,
  Weight,
} from "lucide-react";
import AppSectionBandFresh from "@/components/layout/AppSectionBandFresh";
import PrimaryIconButton from "@/components/button/PrimaryIconButton";
import SecondaryIconButton from "@/components/button/SecondaryIconButton";
import "@/styles/announcement/common.css";
import "@/styles/announcement/detail.css";

export default function AnnouncementDetailPageComponent() {
  const params = useParams<{ id: string }>();
  const id = params.id ?? "";
  const listingFallback = useMemo(
    () => ({
      id,
      title: "Профессиональный кий Predator 314-3",
      category: "Оборудование",
      subcategory: "Кий",
      condition: "Б/у",
      price: "85 000 ₸",
      city: "Алматы, Казахстан",
      publishedAt: "Опубликовано 2 часа назад",
      description:
        "Продам профессиональный кий Predator 314-3 в отличном состоянии. Использовался аккуратно, подходит для русской пирамиды и пула.",
      details: [
        { label: "Бренд", value: "Predator" },
        { label: "Модель", value: "314-3" },
        { label: "Длина", value: "147 см" },
        { label: "Вес", value: "19 oz (538 г)" },
        { label: "Состояние", value: "Б/у — отличное" },
      ],
      contactName: "Алексей М.",
      phone: "+7 777 123 45 67",
      photos: [
        "https://picsum.photos/seed/announcement-detail-1/1200/760",
        "https://picsum.photos/seed/announcement-detail-2/1200/760",
        "https://picsum.photos/seed/announcement-detail-3/1200/760",
      ],
    }),
    [id],
  );
  const [listing, setListing] = useState(listingFallback);
  const [activePhoto, setActivePhoto] = useState(0);
  const [isSlideshowPaused, setIsSlideshowPaused] = useState(false);
  const [isPhoneVisible, setIsPhoneVisible] = useState(false);
  const [isActionsOpen, setIsActionsOpen] = useState(false);
  const actionsRef = useRef<HTMLDivElement>(null);

  const whatsappDigits = listing.phone.replace(/\D/g, "");
  const whatsappHref = `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(
    `Здравствуйте! Пишу по объявлению "${listing.title}" (#${listing.id}).`,
  )}`;

  function showPrevPhoto() {
    setActivePhoto((prev) => (prev - 1 + listing.photos.length) % listing.photos.length);
  }

  function showNextPhoto() {
    setActivePhoto((prev) => (prev + 1) % listing.photos.length);
  }

  function getSpecIcon(label: string): LucideIcon {
    if (label === "Бренд") return Trophy;
    if (label === "Длина") return Ruler;
    if (label === "Вес") return Weight;
    if (label === "Состояние") return ShieldCheck;
    return Tag;
  }

  useEffect(() => {
    if (listing.photos.length <= 1 || isSlideshowPaused) return;
    const timer = window.setInterval(() => {
      setActivePhoto((prev) => (prev + 1) % listing.photos.length);
    }, 4500);
    return () => {
      window.clearInterval(timer);
    };
  }, [isSlideshowPaused, listing.photos.length]);

  useEffect(() => {
    if (!isActionsOpen) return;
    function handleOutsideClick(event: MouseEvent) {
      if (!actionsRef.current?.contains(event.target as Node)) setIsActionsOpen(false);
    }
    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setIsActionsOpen(false);
    }
    window.addEventListener("mousedown", handleOutsideClick);
    window.addEventListener("keydown", handleEscape);
    return () => {
      window.removeEventListener("mousedown", handleOutsideClick);
      window.removeEventListener("keydown", handleEscape);
    };
  }, [isActionsOpen]);

  function handleDelete() {
    void (async () => {
      try {
        await fetch(`/api/announcements/${listing.id}`, { method: "DELETE" });
      } catch {
        console.log("Delete announcement payload", { id: listing.id });
      }
    })();
    setIsActionsOpen(false);
  }

  useEffect(() => {
    let cancelled = false;
    async function bootstrapDetail() {
      try {
        const response = await fetch(`/api/announcements/${id}`, {
          method: "GET",
          cache: "no-store",
        });
        if (!response.ok) return;
        const payload = await response.json();
        const row = payload?.item ?? payload;
        if (!row || cancelled) return;
        setListing({
          id: String(row.id ?? id),
          title: String(row.title ?? listingFallback.title),
          category: String(row.category ?? listingFallback.category),
          subcategory: String(row.subcategory ?? listingFallback.subcategory),
          condition: String(row.condition ?? listingFallback.condition),
          price: String(row.priceLabel ?? row.price ?? listingFallback.price),
          city: String(row.city ?? listingFallback.city),
          publishedAt: String(row.publishedAt ?? row.published_at ?? listingFallback.publishedAt),
          description: String(row.description ?? listingFallback.description),
          details: Array.isArray(row.details) && row.details.length > 0 ? row.details : listingFallback.details,
          contactName: String(row.contactName ?? row.contact_name ?? listingFallback.contactName),
          phone: String(row.phone ?? listingFallback.phone),
          photos: Array.isArray(row.photos) && row.photos.length > 0 ? row.photos : listingFallback.photos,
        });
      } catch {
        // keep fallback mock until detail endpoint contract is ready
      }
    }
    void bootstrapDetail();
    return () => {
      cancelled = true;
    };
  }, [id, listingFallback]);

  return (
    <main className="page-shell">
      <div className="page-shell__wrap max-w w-full">
        <AppSectionBandFresh
          greenTitle="Лента платформы"
          title={`Объявление #${id}`}
          type="announcement"
          icon={Megaphone}
          filters={false}
          manager={true}
        />
        <section className="announcement-page">
          <article className="announcement-detail">
            <div className="announcement-detail__top">
              <div className="announcement-detail__gallery">
                <div
                  className="announcement-detail__hero"
                  onMouseEnter={() => setIsSlideshowPaused(true)}
                  onMouseLeave={() => setIsSlideshowPaused(false)}
                >
                  {listing.photos.map((photo, index) => (
                    <Image
                      key={photo}
                      src={photo}
                      alt={`${listing.title} - ${index + 1}`}
                      width={1200}
                      height={760}
                      className={["announcement-detail__hero-image", activePhoto === index ? "announcement-detail__hero-image--active" : ""]
                        .filter(Boolean)
                        .join(" ")}
                      unoptimized
                    />
                  ))}
                  {listing.photos.length > 1 ? (
                    <>
                      <button type="button" className="announcement-detail__hero-nav announcement-detail__hero-nav--prev" onClick={showPrevPhoto} aria-label="Предыдущее фото">
                        <ChevronLeft size={18} />
                      </button>
                      <button type="button" className="announcement-detail__hero-nav announcement-detail__hero-nav--next" onClick={showNextPhoto} aria-label="Следующее фото">
                        <ChevronRight size={18} />
                      </button>
                    </>
                  ) : null}
                </div>
                <div className="announcement-detail__thumbs">
                  {listing.photos.map((photo, index) => (
                    <button
                      key={photo}
                      type="button"
                      className={["announcement-detail__thumb", activePhoto === index ? "announcement-detail__thumb--active" : ""].filter(Boolean).join(" ")}
                      onClick={() => setActivePhoto(index)}
                      aria-label={`Фото ${index + 1}`}
                    >
                      <Image src={photo} alt={`${listing.title} - ${index + 1}`} width={160} height={96} className="announcement-detail__thumb-image" unoptimized />
                    </button>
                  ))}
                </div>
              </div>
              <aside className="announcement-detail__side">
                <div className="announcement-detail__panel">
                  <div className="announcement-detail__actions" ref={actionsRef}>
                    <button
                      type="button"
                      className="announcement-detail__actions-trigger"
                      aria-label="Действия с объявлением"
                      aria-haspopup="menu"
                      aria-expanded={isActionsOpen}
                      onClick={() => setIsActionsOpen((prev) => !prev)}
                    >
                      <MoreHorizontal size={18} />
                    </button>
                    {isActionsOpen ? (
                      <div className="announcement-detail__actions-menu" role="menu">
                        <Link href={`/announcement/${listing.id}/update`} className="announcement-detail__actions-item" role="menuitem" onClick={() => setIsActionsOpen(false)}>
                          <Pencil size={14} />
                          <span>Редактировать</span>
                        </Link>
                        <button type="button" className="announcement-detail__actions-item announcement-detail__actions-item--danger" role="menuitem" onClick={handleDelete}>
                          <Trash2 size={14} />
                          <span>Удалить</span>
                        </button>
                      </div>
                    ) : null}
                  </div>
                  <div className="announcement-detail__chips">
                    <span>{listing.category}</span>
                    <span>{listing.subcategory}</span>
                    <span>{listing.condition}</span>
                  </div>
                  <h2 className="announcement-detail__title">{listing.title}</h2>
                  <p className="announcement-detail__price">{listing.price}</p>
                  <div className="announcement-detail__meta">
                    <p>
                      <MapPin size={14} /> {listing.city}
                    </p>
                    <p>
                      <Clock3 size={14} /> {listing.publishedAt}
                    </p>
                  </div>
                </div>
                <div className="announcement-detail__panel">
                  <p className="announcement-detail__section-caption">Контакт</p>
                  <div className="announcement-detail__contact-head">
                    <div>
                      <p className="announcement-detail__contact-name">{listing.contactName}</p>
                    </div>
                  </div>
                  <PrimaryIconButton
                    text={isPhoneVisible ? listing.phone : "Показать телефон"}
                    icon={Phone}
                    className="announcement-detail__cta announcement-detail__cta--primary"
                    onClick={() => setIsPhoneVisible((prev) => !prev)}
                  />
                  <SecondaryIconButton
                    text="Написать сообщение"
                    icon={MessageCircle}
                    className="announcement-detail__cta announcement-detail__cta--ghost"
                    onClick={() => {
                      window.open(whatsappHref, "_blank", "noopener,noreferrer");
                    }}
                  />
                </div>
              </aside>
            </div>
            <div className="announcement-detail__bottom">
              <section className="announcement-detail__panel">
                <p className="announcement-detail__section-caption">Описание</p>
                <p className="announcement-detail__text">{listing.description}</p>
              </section>
              <section className="announcement-detail__panel">
                <p className="announcement-detail__section-caption">Характеристики</p>
                <div className="announcement-detail__specs">
                  {listing.details.map((item) => {
                    const Icon = getSpecIcon(item.label);
                    return (
                      <div key={item.label} className="announcement-detail__spec-row">
                        <p className="announcement-detail__spec-label">
                          <Icon size={14} />
                          <span>{item.label}</span>
                        </p>
                        <p className="announcement-detail__spec-value">{item.value}</p>
                      </div>
                    );
                  })}
                </div>
              </section>
            </div>
          </article>
        </section>
      </div>
    </main>
  );
}
