"use client";

import Image from "next/image";
import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useParams } from "next/navigation";
import { User } from "@/types/user";
import { userService } from "@/services/userService";
import {
  ChevronLeft,
  ChevronRight,
  Clock3,
  Heart,
  MapPin,
  Megaphone,
  MessageCircle,
  MoreHorizontal,
  Pause,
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
import ConfirmDialog from "@/components/feedback/ConfirmDialog";
import { useUserAuth } from "@/hooks/useUserAuth";
import { announcementService } from "@/services/announcementService";
import { useToast } from "@/components/toast/ToastProvider";
import { getUserErrorMessage } from "@/utils/userError";
import "@/styles/announcement/common.css";
import "@/styles/announcement/detail.css";
import { readAnnouncementFavoriteIds, writeAnnouncementFavoriteIds } from "@/lib/announcementFavorites";
import { ANNOUNCEMENT_LIST_SEED } from "@/data/announcementSeed";
import type { AnnouncementItem } from "@/components/announcement/AnnouncementListCard";

type ListingSpec = { label: string; value: string };

type ListingDetailModel = {
  id: string;
  title: string;
  category: string;
  subcategory: string;
  condition: string;
  price: string;
  city: string;
  publishedAt: string;
  description: string;
  contactName: string;
  phone: string;
  photos: string[];
  priceType?: string;
  equipmentType?: string;
  experience?: string;
  qualification?: string;
  actionType?: string;
  ballDiameter?: string;
  ballMaterial?: string;
  ballNumbering?: string;
  cueBallColor?: string;
  cueBallDiameter?: string;
  tableManufacturer?: string;
  tableSize?: string;
  tableMaterial?: string;
  tableSlabThickness?: string;
  furnitureType?: string;
  cueView?: string;
  cueTrimming?: string;
  cueMaterial?: string;
  cueComposition?: string;
  cueManufacturer?: string;
  accessoryType?: string;
};

function valueOrDash(value?: string): string {
  const normalized = value?.trim();
  return normalized ? normalized : "—";
}

function translateCategory(category: string): string {
  const translations: Record<string, string> = {
    "equipment": "Оборудование",
    "coach": "Услуги",
    "master": "Услуги",
    "cues": "Кии",
    "cue": "Кии",
    "ball": "Шары",
    "table": "Столы",
    "furniture": "Мебель",
    "accessory": "Аксессуары",
    "training": "Тренировки",
    "repair": "Ремонт"
  };
  return translations[category.toLowerCase()] || category;
}

function translatePriceType(priceType: string): string {
  const translations: Record<string, string> = {
    "fixed": "Фиксированная",
    "negotiable": "Переговорная",
    "hourly": "Почасовая"
  };
  return translations[priceType.toLowerCase()] || priceType;
}

function buildListingSpecs(listing: ListingDetailModel): ListingSpec[] {
  const specs: ListingSpec[] = [];
  // Приводим к нижнему регистру для безопасного сравнения
  const category = listing.category.toLowerCase();
  const sub = (listing.equipmentType || listing.subcategory || "").toLowerCase();

  specs.push({ label: "Категория", value: translateCategory(listing.category) });
  specs.push({ label: "Тип цены", value: translatePriceType(listing.priceType || "") });

  // Проверяем как английский слаг, так и русское название
  const isEquipment = category === "equipment" || category === "оборудование";
  const isCoach = category === "coach" || category === "услуги" || category === "тренер";
  const isMaster = category === "master" || category === "мастер";

  if (isEquipment) {
    specs.push({ label: "Состояние товара", value: valueOrDash(listing.condition) });
    specs.push({ label: "Подкатегория", value: translateCategory(listing.equipmentType || listing.subcategory || "") });

    // Проверка подкатегорий (с учетом разных вариантов написания)
    if (sub.includes("шар") || sub.includes("ball")) {
      specs.push({ label: "Диаметр шара", value: valueOrDash(listing.ballDiameter) });
      specs.push({ label: "Материал шара", value: valueOrDash(listing.ballMaterial) });
      specs.push({ label: "Нумерация шаров", value: valueOrDash(listing.ballNumbering) });
      specs.push({ label: "Цвет битка", value: valueOrDash(listing.cueBallColor) });
    } else if (sub.includes("стол") || sub.includes("table")) {
      specs.push({ label: "Производитель", value: valueOrDash(listing.tableManufacturer) });
      specs.push({ label: "Размер стола", value: valueOrDash(listing.tableSize) });
      specs.push({ label: "Материал", value: valueOrDash(listing.tableMaterial) });
      specs.push({ label: "Толщина плиты", value: valueOrDash(listing.tableSlabThickness) });
    } else if (sub.includes("кий") || sub.includes("cue")) {
      specs.push({ label: "Вид кия", value: valueOrDash(listing.cueView) });
      specs.push({ label: "Оплетка", value: valueOrDash(listing.cueTrimming) });
      specs.push({ label: "Материал", value: valueOrDash(listing.cueMaterial) });
      specs.push({ label: "Состав", value: valueOrDash(listing.cueComposition) });
      specs.push({ label: "Производитель", value: valueOrDash(listing.cueManufacturer) });
    } else if (sub.includes("аксессуар") || sub.includes("accessory")) {
      specs.push({ label: "Тип", value: valueOrDash(listing.accessoryType) });
      specs.push({ label: "Производитель", value: valueOrDash(listing.cueManufacturer) });
    }
  } else if (isCoach || isMaster) {
    specs.push({ label: "Опыт специалиста", value: valueOrDash(listing.experience) });
    if (isCoach) specs.push({ label: "Квалификация", value: valueOrDash(listing.qualification) });
    if (isMaster) specs.push({ label: "Тип услуги", value: valueOrDash(listing.actionType) });
  }

  return specs;
}

export default function AnnouncementDetailPageComponent() {
  const { user } = useUserAuth();
  const { showToast } = useToast();
  const params = useParams<{ id: string }>();
  const id = params.id ?? "";
  const listingFallback = useMemo(
    (): ListingDetailModel => ({
      id,
      title: "Загрузка...",
      category: "",
      subcategory: "",
      equipmentType: "",
      condition: "",
      price: "",
      priceType: "",
      city: "",
      publishedAt: "",
      description: "",
      contactName: "",
      phone: "",
      photos: [],
    }),
    [id],
  );
  const [listing, setListing] = useState(listingFallback);
  const [activePhoto, setActivePhoto] = useState(0);
  const [isSlideshowPaused, setIsSlideshowPaused] = useState(false);
  const [isPhoneVisible, setIsPhoneVisible] = useState(false);
  const [isActionsOpen, setIsActionsOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [favoriteIds, setFavoriteIds] = useState<number[]>(() => readAnnouncementFavoriteIds());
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

  function handleDeleteClick() {
    setIsDeleteDialogOpen(true);
    setIsActionsOpen(false);
  }

  function handleDeleteConfirm() {
    if (isDeleting) return;
    setIsDeleting(true);
    void (async () => {
      try {
        const response = await fetch(`/api/announcements/${listing.id}`, { method: "DELETE" });
        if (!response.ok) {
          const data = await response.json().catch(() => undefined);
          throw { response: { status: response.status, data } };
        }
        showToast({
          variant: "success",
          title: "Объявление удалено",
          message: "Объявление успешно удалено.",
        });
        setIsDeleteDialogOpen(false);
        window.location.href = "/announcement";
      } catch (error) {
        const message = getUserErrorMessage(error, "Не удалось удалить объявление.");
        showToast({
          variant: "error",
          title: "Ошибка удаления объявления",
          message,
        });
      } finally {
        setIsDeleting(false);
      }
    })();
  }

  function handleDeactivateClick() {
    setIsActionsOpen(false);
    void (async () => {
      try {
        await announcementService.toggleStatus(Number(listing.id), 'inactive');
        showToast({
          variant: "success",
          title: "Объявление деактивировано",
          message: "Объявление перемещено в неактивные.",
        });
        // Перенаправляем в профиль на вкладку неактивных объявлений
        window.location.href = "/profile?tab=announcements&announcementTab=inactive";
      } catch (error) {
        const message = getUserErrorMessage(error, "Не удалось деактивировать объявление.");
        showToast({
          variant: "error",
          title: "Ошибка деактивации объявления",
          message,
        });
      }
    })();
  }

  useEffect(() => {
    writeAnnouncementFavoriteIds(favoriteIds);
  }, [favoriteIds]);

  useEffect(() => {
    let cancelled = false;
    async function bootstrapDetail() {
      try {
        // Указываем тип User | null вместо any
        let userData: User | null = null; 
        try {
          // Предполагаем, что сервис возвращает тип User
          userData = await userService.getById(84);
        } catch (error) {
          console.error('Failed to load user data:', error);
        }

        // Ищем объявление в seed данных
        const seedItem = ANNOUNCEMENT_LIST_SEED.find(item => String(item.id) === id) as AnnouncementItem & {
          phone?: string;
          experience?: string;
          qualification?: string;
          action_type?: string;
          diameter?: string;
          material?: string;
          numbering?: boolean;
          cue_ball_color?: string;
          cue_ball_diameter?: string;
          manufacturer?: string;
          size?: string;
          slab_thickness?: string;
          view?: string;
          trimming?: string;
          composition?: string;
          furniture_type?: string;
          accessory_type?: string;
        };

        if (!seedItem || cancelled) return;

        // Format price from seed data
        const formattedPrice = seedItem.price_type === "negotiable" || !seedItem.price
          ? "Договорная"
          : seedItem.price_type === "hourly"
            ? `${seedItem.price?.toLocaleString()} KZT / ч`
            : `${seedItem.price?.toLocaleString()} KZT`;

        // Format date from seed data
        const formattedDate = seedItem.publishedAt || (
          seedItem.created_at
            ? new Date(seedItem.created_at).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' })
            : "Недавно"
        );

        setListing({
          id: String(seedItem.id),
          title: seedItem.title,
          category: seedItem.category || "equipment", // Сохраняем слаг для логики
          subcategory: seedItem.subcategory || "",
          condition: seedItem.condition === "used" ? "Б/у" : "Новое",
          price: formattedPrice,
          priceType: seedItem.price_type || "fixed",
          city: userData?.city || seedItem.city,
          publishedAt: formattedDate,
          description: seedItem.description,
          contactName: userData ? `${userData.lastName} ${userData.firstName}` : "Контактное лицо",
          phone: userData?.phone || seedItem.phone || "+7 777 123 45 67",
          photos: seedItem.imageUrl ? [seedItem.imageUrl] : listingFallback.photos,
          equipmentType: seedItem.subcategory || "", // Используем слаг
          experience: seedItem.experience || "",
          qualification: seedItem.qualification || "",
          actionType: seedItem.action_type || "",
          ballDiameter: seedItem.diameter || "",
          ballMaterial: seedItem.material || "",
          ballNumbering: seedItem.numbering ? "Да" : "",
          cueBallColor: seedItem.cue_ball_color || "",
          cueBallDiameter: seedItem.cue_ball_diameter || "",
          tableManufacturer: seedItem.manufacturer || "",
          tableSize: seedItem.size || "",
          tableMaterial: seedItem.material || "",
          tableSlabThickness: seedItem.slab_thickness || "",
          furnitureType: seedItem.furniture_type || "",
          cueView: seedItem.view || "",
          cueTrimming: seedItem.trimming || "",
          cueMaterial: seedItem.material || "",
          cueComposition: seedItem.composition || "",
          cueManufacturer: seedItem.manufacturer || "",
          accessoryType: seedItem.accessory_type || "",
        });
      } catch (error) {
        console.error('Failed to load announcement data:', error);
        // Ошибка уже обработана в основном блоке try
      }
    }
    void bootstrapDetail();
    return () => {
      cancelled = true;
    };
  }, [id, listingFallback]);

  const listingNumericId = Number(listing.id);
  const canToggleFavorite = Number.isFinite(listingNumericId) && listingNumericId > 0;
  const isFavorite = canToggleFavorite && favoriteIds.includes(listingNumericId);
  const listingSpecs = useMemo(() => buildListingSpecs(listing), [listing]);
  const canManageAnnouncement = user?.type === "juridical";

  function toggleFavorite() {
    if (!canToggleFavorite) return;
    setFavoriteIds((current) =>
      current.includes(listingNumericId)
        ? current.filter((itemId) => itemId !== listingNumericId)
        : [...current, listingNumericId],
    );
  }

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
                      className={`announcement-detail__favorite ${isFavorite ? "is-active" : ""}`}
                      aria-label={isFavorite ? "Убрать из избранного" : "Добавить в избранное"}
                      aria-pressed={isFavorite}
                      onClick={toggleFavorite}
                      disabled={!canToggleFavorite}
                    >
                      <Heart size={17} />
                    </button>
                    {canManageAnnouncement ? (
                      <>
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
                            <button type="button" className="announcement-detail__actions-item announcement-detail__actions-item--warning" role="menuitem" onClick={handleDeactivateClick}>
                              <Pause size={14} />
                              <span>Деактивировать</span>
                            </button>
                            <button type="button" className="announcement-detail__actions-item announcement-detail__actions-item--danger" role="menuitem" onClick={handleDeleteClick}>
                              <Trash2 size={14} />
                              <span>Удалить</span>
                            </button>
                          </div>
                        ) : null}
                      </>
                    ) : null}
                  </div>
                  <div className="announcement-detail__chips">
                    <span>{translateCategory(listing.category)}</span>
                    <span>{translateCategory(listing.equipmentType || listing.subcategory || "")}</span>
                    {listing.category !== "coach" && listing.category !== "master" && (
                      <span>{listing.condition}</span>
                    )}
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
                  {listingSpecs.map((item) => {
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
      <ConfirmDialog
        isOpen={isDeleteDialogOpen}
        title="Удалить объявление?"
        description="Объявление будет удалено без возможности восстановления."
        confirmText="Удалить"
        isConfirming={isDeleting}
        onCancel={() => setIsDeleteDialogOpen(false)}
        onConfirm={handleDeleteConfirm}
      />
    </main>
  );
}
