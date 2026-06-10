"use client";

import Image from "next/image";
import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import type { Announcement } from "@/types/announcement";
import { toApiAssetUrl } from "@/lib/apiAsset";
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
  Play,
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
import type { BreadcrumbItem } from "@/components/layout/AppBreadcrumbs";
import PrimaryIconButton from "@/components/button/PrimaryIconButton";
import SecondaryIconButton from "@/components/button/SecondaryIconButton";
import ConfirmDialog from "@/components/feedback/ConfirmDialog";
import { useUserAuth } from "@/hooks/useUserAuth";
import { announcementService } from "@/services/announcementService";
import { useToast } from "@/components/toast/ToastProvider";
import { getUserErrorMessage } from "@/utils/userError";
import "@/styles/announcement/common.css";
import "@/styles/announcement/detail.css";
import {
  readAnnouncementFavoriteIds,
  upsertAnnouncementFavoriteSlugs,
  writeAnnouncementFavoriteIds,
} from "@/lib/announcementFavorites";
import AnnouncementImagePlaceholder from "@/components/announcement/AnnouncementImagePlaceholder";

type ListingSpec = { label: string; value: string };

type ListingDetailModel = {
  id: number;
  slug: string;
  status: "active" | "inactive";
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
  whatsAppPhone?: string;
  photos: string[];
  priceType?: string;
  equipmentType?: string;
  experience?: string;
  qualification?: string;
  studentSkillLevel?: string;
  ballDiameter?: string;
  ballMaterial?: string;
  ballNumbering?: string;
  cueBallColor?: string;
  tableManufacturer?: string;
  tableSize?: string;
  tableMaterial?: string;
  tableSlabThickness?: string;
  tableFurnitureType?: string;
  furnitureKind?: string;
  cueCut?: string;
  cueMaterial?: string;
  cueComposition?: string;
  cueManufacturer?: string;
  accessoryType?: string;
};

function valueOrDash(value?: string): string {
  const normalized = value?.trim();
  return normalized ? normalized : "—";
}

function translateServiceRole(subcategory: string): string {
  const k = subcategory.trim().toLowerCase();
  if (k === "coach") return "Тренер";
  if (k === "master") return "Мастер";
  return "";
}

function translateCategory(category: string): string {
  const translations: Record<string, string> = {
    "equipment": "Оборудование",
    "coach": "Услуги",
    "master": "Услуги",
    "cues": "Кии",
    "cue": "Кии",
    "balls": "Шары",
    "ball": "Шары",
    // "chalk": "Мел",
    // "cases": "Кейсы",
    // "gloves": "Перчатки",
    "table": "Столы",
    "tables": "Столы",
    "furniture": "Мебель",
    "accessory": "Аксессуары",
    "accessories": "Аксессуары",
    "training": "Тренировки",
    "repair": "Ремонт"
  };
  return translations[category.toLowerCase()] || category;
}

function translatePriceType(priceType: string): string {
  const translations: Record<string, string> = {
    "fixed": "Фиксированная",
    "negotiable": "Договорная",
    "hourly": "Почасовая",
  };
  return translations[priceType.toLowerCase()] ?? priceType;
}

function translateValue(value: string): string {
  const map: Record<string, string> = {
    // Состояние
    "new": "Новое",
    "used": "Б/У",
    // Материалы
    "phenolic": "Фенол",
    "resin": "Смола",
    "slate": "Сланец",
    "wood": "Дерево",
    "carbon": "Карбон",
    "maple": "Клён",
    "ash": "Ясень",
    "leather": "Кожа",
    "linen": "Лён",
    // Размеры столов
    "7ft": "7 футов",
    "8ft": "8 футов",
    "9ft": "9 футов",
    // Толщина плиты
    "19mm": "19 мм",
    "25mm": "25 мм",
    "30mm": "30 мм",
    // Диаметр шара
    "50mm": "50 мм",
    "57mm": "57 мм",
    "61mm": "61 мм",
    
    "one-piece": "Односоставной",
    "two-piece": "Двухсоставной",
    // Состав кия (канон бэкенда, subcategory cues)
    "two_piece": "Двухсоставной",
    "three_piece": "Трёхсоставной",
    "shortened": "Укороченный",
    "one_piece": "Цельный",
    "four_piece": "Четырёхсоставной",
    // Тип мебели
    "chair": "Стулья",
    "rack": "Стойки",
    "light": "Светильники",
    // Аксессуары
    // "chalk": "Мел",
    // "glove": "Перчатки",
    // "bridge": "Мостик",
    // Нумерация
    "true": "С нумерацией",
    "false": "Без нумерации",
    // Уровни тренера
    "beginner": "Начинающим",
    "intermediate": "Средний уровень",
    "advanced": "Продвинутый",
    "professional": "Профессионалам",
    // Тип работ мастера (qualification)
    "repair": "Ремонт",
    "maintenance": "Обслуживание",
    "installation": "Установка",
    "consultation": "Консультация",
  };
  return map[value] ?? map[value.toLowerCase()] ?? value;
}

function valueOrDashTranslated(value?: string): string {
  const normalized = value?.trim();
  if (!normalized) return "—";
  return translateValue(normalized);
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
    specs.push({ label: "Состояние товара", value: valueOrDashTranslated(listing.condition) });
    specs.push({ label: "Подкатегория", value: translateCategory(listing.equipmentType || listing.subcategory || "") });

    // Проверка подкатегорий (с учетом разных вариантов написания)
    if (sub.includes("шар") || sub.includes("ball")) {
      specs.push({ label: "Диаметр шара", value: valueOrDashTranslated(listing.ballDiameter) });
      specs.push({ label: "Материал шара", value: valueOrDashTranslated(listing.ballMaterial) });
      specs.push({ label: "Нумерация шаров", value: valueOrDashTranslated(listing.ballNumbering) });
      // specs.push({ label: "Цвет cue-шара", value: valueOrDash(listing.cueBallColor) });
    } else if (sub.includes("стол") || sub.includes("table")) {
      specs.push({ label: "Производитель", value: valueOrDash(listing.tableManufacturer) });
      specs.push({ label: "Размер стола", value: valueOrDashTranslated(listing.tableSize) });
      specs.push({ label: "Материал", value: valueOrDashTranslated(listing.tableMaterial) });
      specs.push({ label: "Толщина плиты", value: valueOrDashTranslated(listing.tableSlabThickness) });
      specs.push({ label: "Обивка / отделка стола", value: valueOrDash(listing.tableFurnitureType) });
    } else if (sub.includes("мебел") || sub.includes("furniture")) {
      specs.push({ label: "Вид мебели", value: valueOrDashTranslated(listing.furnitureKind) });
    } else if (sub.includes("кий") || sub.includes("cue")) {
      specs.push({ label: "Запил кия", value: valueOrDash(listing.cueCut) });
      specs.push({ label: "Материал", value: valueOrDashTranslated(listing.cueMaterial) });
      specs.push({ label: "Состав", value: valueOrDashTranslated(listing.cueComposition) });
      specs.push({ label: "Производитель", value: valueOrDash(listing.cueManufacturer) });
    } else if (sub.includes("аксессуар") || sub.includes("accessory")) {
      specs.push({ label: "Тип", value: valueOrDashTranslated(listing.accessoryType) });
    }
  } else if (isCoach || isMaster) {
    specs.push({ label: "Опыт специалиста", value: valueOrDash(listing.experience) });
    if (isCoach) {
      specs.push({ label: "Квалификация", value: valueOrDash(listing.qualification) });
      specs.push({
        label: "Уровень учеников",
        value: valueOrDashTranslated(listing.studentSkillLevel),
      });
    }
    if (isMaster) {
      specs.push({
        label: "Тип работы",
        value: valueOrDashTranslated(listing.qualification),
      });
    }
  }

  return specs;
}

export default function AnnouncementDetailPageComponent() {
  const router = useRouter();
  const { user, userId } = useUserAuth();
  const { showToast } = useToast();
  const params = useParams<{ id: string }>();
  const slug = params.id?.trim() ?? "";
  const listingFallback = useMemo(
    (): ListingDetailModel => ({
      id: 0,
      slug,
      status: "active",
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
      whatsAppPhone: "",
      photos: [],
    }),
    [slug],
  );
  const [listing, setListing] = useState(listingFallback);
  const [activePhoto, setActivePhoto] = useState(0);
  const [isSlideshowPaused, setIsSlideshowPaused] = useState(false);
  const [isPhoneVisible, setIsPhoneVisible] = useState(false);
  const [isActionsOpen, setIsActionsOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [favoriteIds, setFavoriteIds] = useState<number[]>([]);
  const [favoritesHydrated, setFavoritesHydrated] = useState(false);
  const actionsRef = useRef<HTMLDivElement>(null);

  const whatsappDigits = (listing.whatsAppPhone?.trim() || listing.phone || "").replace(/\D/g, "");
  const whatsappHref =
    whatsappDigits.length > 0
      ? `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(
          `Здравствуйте! Пишу по объявлению "${listing.title}" (#${listing.id}).`,
        )}`
      : "";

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
        await announcementService.delete(Number(listing.id));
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

  function handleToggleStatusClick() {
    setIsActionsOpen(false);
    const nextStatus = listing.status === "active" ? "inactive" : "active";

    void (async () => {
      try {
        await announcementService.toggleStatus(Number(listing.id), nextStatus);

        setListing((current) => ({
          ...current,
          status: nextStatus,
        }));

        showToast({
          variant: "success",
          title: nextStatus === "inactive" ? "Объявление деактивировано" : "Объявление активировано",
          message:
            nextStatus === "inactive"
              ? "Объявление перемещено в неактивные."
              : "Объявление перемещено в активные.",
        });
      } catch (error) {
        const message = getUserErrorMessage(
          error,
          listing.status === "active"
            ? "Не удалось деактивировать объявление."
            : "Не удалось активировать объявление.",
        );

        showToast({
          variant: "error",
          title: listing.status === "active" ? "Ошибка деактивации объявления" : "Ошибка активации объявления",
          message,
        });
      }
    })();
  }

  useEffect(() => {
    setFavoriteIds(readAnnouncementFavoriteIds(userId));
    setFavoritesHydrated(true);
  }, [userId]);

  useEffect(() => {
    if (!favoritesHydrated || userId == null) return;
    writeAnnouncementFavoriteIds(userId, favoriteIds);
  }, [favoriteIds, favoritesHydrated, userId]);

  useEffect(() => {
    let cancelled = false;
    async function bootstrapDetail() {
      try {
        const data: Announcement = await announcementService.getById(slug);
        if (cancelled) return;
        upsertAnnouncementFavoriteSlugs(userId, [{ id: data.id, slug: data.slug }]);
        const characteristics = data.characteristics ?? {};

        const rawCat = data.category as unknown;
        const categoryCategory: string =
          typeof rawCat === "string"
            ? rawCat
            : rawCat && typeof rawCat === "object" && "category" in (rawCat as object)
              ? String((rawCat as { category: unknown }).category ?? "")
              : "";

        let resolvedSubcategory = String(data.subcategory ?? "").trim();
        if (
          !resolvedSubcategory &&
          rawCat &&
          typeof rawCat === "object" &&
          "subcategory" in (rawCat as object)
        ) {
          resolvedSubcategory = String((rawCat as { subcategory?: unknown }).subcategory ?? "").trim();
        }

        const EQUIPMENT_SUBCATEGORIES = new Set([
          "balls",
          "tables",
          "cues",
          "chalk",
          "cases",
          "gloves",
          "accessories",
          "furniture",
        ]);
        let categorySlug = "master";
        if (categoryCategory === "equipment" || EQUIPMENT_SUBCATEGORIES.has(resolvedSubcategory)) {
          categorySlug = "equipment";
        } else if (categoryCategory === "coach" || resolvedSubcategory === "coach") {
          categorySlug = "coach";
        } else if (categoryCategory === "master" || resolvedSubcategory === "master") {
          categorySlug = "master";
        }

        const equipmentTypeMap: Record<string, string> = {
          balls: "ball",
          tables: "table",
          cues: "cue",
          chalk: "chalk",
          cases: "cases",
          gloves: "gloves",
          accessories: "accessory",
          furniture: "furniture",
        };
        const equipmentTypeSlug =
          categorySlug === "equipment"
            ? equipmentTypeMap[resolvedSubcategory] ?? ""
            : "";

        const formattedPrice =
          data.priceType === "negotiable" || !data.price
            ? "Договорная"
            : data.priceType === "hourly"
              ? `${data.price.toLocaleString()} ${data.currency} / ч`
              : `${data.price.toLocaleString()} ${data.currency}`;

        const createdAt = data.createdAt ? new Date(data.createdAt) : null;
        const formattedDate =
          createdAt && !Number.isNaN(createdAt.getTime())
            ? createdAt.toLocaleDateString("ru-RU", { day: "numeric", month: "short" })
            : "Недавно";

        const contactName =
          data.seller
            ? `${data.seller.lastName} ${data.seller.firstName}`.trim()
            : "Контактное лицо";

        setListing({
          id: data.id,
          slug: data.slug,
          status: data.status,
          title: data.title,
          category: categorySlug,
          subcategory: resolvedSubcategory,
          equipmentType: equipmentTypeSlug,
          condition: data.condition === "used" ? "Б/у" : "Новое",
          price: formattedPrice,
          priceType: data.priceType,
          city: data.city,
          publishedAt: formattedDate,
          description: data.description,
          contactName,
          phone: data.phone ?? "",
          whatsAppPhone: data.whatsAppPhone ?? "",
          photos: Array.isArray(data.images)
            ? data.images.map((url) => toApiAssetUrl(url) ?? url).filter(Boolean)
            : [],
          experience: String(characteristics.experience ?? ""),
          qualification: String(characteristics.qualification ?? ""),
          studentSkillLevel: String(characteristics.studentSkillLevel ?? ""),
          ballDiameter: String(characteristics.ballDiameter ?? ""),
          ballMaterial: String(characteristics.ballMaterial ?? ""),
          ballNumbering: String(characteristics.ballNumbering ?? ""),
          cueBallColor: String(characteristics.cueBallColor ?? ""),
          tableManufacturer: String(characteristics.tableManufacturer ?? ""),
          tableSize: String(characteristics.tableSize ?? ""),
          tableMaterial: String(characteristics.tableMaterial ?? ""),
          tableSlabThickness: String(characteristics.tableSlabThickness ?? ""),
          tableFurnitureType: String(characteristics.tableFurnitureType ?? ""),
          furnitureKind: String(characteristics.furnitureKind ?? ""),
          cueCut: String(characteristics.cueCut ?? ""),
          cueMaterial: String(characteristics.cueMaterial ?? ""),
          cueComposition: String(characteristics.cueComposition ?? ""),
          cueManufacturer: String(characteristics.cueManufacturer ?? ""),
          accessoryType: String(characteristics.accessoryType ?? ""),
        });
        if (/^\d+$/.test(slug) && data.slug && data.slug !== slug) {
          router.replace(`/announcement/${data.slug}`);
        }
      } catch {}
    }
    void bootstrapDetail();
    return () => {
      cancelled = true;
    };
  }, [slug, listingFallback, router, userId]);

  const listingNumericId = listing.id;
  const canToggleFavorite =
    Number.isFinite(listingNumericId) && listingNumericId > 0 && userId != null;
  const isFavorite = Number.isFinite(listingNumericId) && listingNumericId > 0 && favoriteIds.includes(listingNumericId);
  const listingSpecs = useMemo(() => buildListingSpecs(listing), [listing]);
  const detailSecondChipText = useMemo(() => {
    if (listing.category === "coach" || listing.category === "master") {
      return translateServiceRole(listing.subcategory || listing.category);
    }
    return translateCategory(listing.equipmentType || listing.subcategory || "");
  }, [listing]);
  const canManageAnnouncement = Boolean(user?.subscription?.isActive);

  const announcementBreadcrumbItems = useMemo((): BreadcrumbItem[] => {
    const titleLabel =
      listing.title.trim().length > 0 ? listing.title.trim() : "Объявление";
    return [
      { label: "Главная", href: "/" },
      { label: "Объявления", href: "/announcement" },
      { label: titleLabel },
    ];
  }, [listing.title]);

  function toggleFavorite() {
    if (!Number.isFinite(listingNumericId) || listingNumericId <= 0 || userId == null) return;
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
          title={`Объявление`}
          type="announcement"
          icon={Megaphone}
          filters={false}
          manager={true}
          breadcrumbItems={announcementBreadcrumbItems}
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
                  {listing.photos.length > 0 ? (
                    <>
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
                    </>
                  ) : (
                    <AnnouncementImagePlaceholder variant="hero" />
                  )}
                </div>
                {listing.photos.length > 0 ? (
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
                ) : null}
              </div>
              <aside className="announcement-detail__side">
                <div className="announcement-detail__panel">
                  {userId != null || canManageAnnouncement ? (
                  <div className="announcement-detail__actions" ref={actionsRef}>
                    {userId != null ? (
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
                    ) : null}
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
                            <button type="button" className="announcement-detail__actions-item announcement-detail__actions-item--warning" role="menuitem" onClick={handleToggleStatusClick}>
                              {listing.status === "active" ? <Pause size={14} /> : <Play size={14} />}
                              <span>{listing.status === "active" ? "Деактивировать" : "Активировать"}</span>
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
                  ) : null}
                  <div className="announcement-detail__chips">
                    <span>{translateCategory(listing.category)}</span>
                    {detailSecondChipText ? <span>{detailSecondChipText}</span> : null}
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
                  {whatsappHref ? (
                    <SecondaryIconButton
                      text="WhatsApp"
                      icon={MessageCircle}
                      className="announcement-detail__cta announcement-detail__cta--ghost"
                      onClick={() => {
                        window.open(whatsappHref, "_blank", "noopener,noreferrer");
                      }}
                    />
                  ) : null}
                </div>
              </aside>
            </div>
            <div className="announcement-detail__bottom">
              {listing.description ? (
                <section className="announcement-detail__panel">
                  <p className="announcement-detail__section-caption">Описание</p>
                  <p className="announcement-detail__text">{listing.description}</p>
                </section>
              ) : null}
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
