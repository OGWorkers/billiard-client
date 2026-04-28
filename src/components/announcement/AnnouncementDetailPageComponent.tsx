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

function buildListingSpecs(listing: ListingDetailModel): ListingSpec[] {
  const specs: ListingSpec[] = [];
  const category = listing.category.toLowerCase();
  const equipmentType = (listing.equipmentType || listing.subcategory).toLowerCase();

  specs.push({ label: "Категория", value: valueOrDash(listing.category) });
  specs.push({
    label: "Тип цены",
    value: valueOrDash(listing.priceType),
  });

  if (category === "equipment") {
    specs.push({
      label: "Подкатегория оборудования",
      value: valueOrDash(listing.equipmentType || listing.subcategory),
    });
    specs.push({ label: "Состояние товара", value: valueOrDash(listing.condition) });

    if (equipmentType === "ball") {
      specs.push({ label: "Диаметр шара", value: valueOrDash(listing.ballDiameter) });
      specs.push({ label: "Материал шара", value: valueOrDash(listing.ballMaterial) });
      specs.push({
        label: "Нумерация шаров",
        value: valueOrDash(listing.ballNumbering),
      });
      specs.push({
        label: "Цвет битка",
        value: valueOrDash(listing.cueBallColor),
      });
      specs.push({
        label: "Диаметр битка",
        value: valueOrDash(listing.cueBallDiameter),
      });
    } else if (equipmentType === "table") {
      specs.push({
        label: "Производитель стола",
        value: valueOrDash(listing.tableManufacturer),
      });
      specs.push({ label: "Размер стола", value: valueOrDash(listing.tableSize) });
      specs.push({
        label: "Материал стола",
        value: valueOrDash(listing.tableMaterial),
      });
      specs.push({
        label: "Толщина плиты",
        value: valueOrDash(listing.tableSlabThickness),
      });
    } else if (equipmentType === "furniture") {
      specs.push({
        label: "Тип мебели",
        value: valueOrDash(listing.furnitureType),
      });
    } else if (equipmentType === "cue") {
      specs.push({ label: "Вид кия", value: valueOrDash(listing.cueView) });
      specs.push({ label: "Оплетка", value: valueOrDash(listing.cueTrimming) });
      specs.push({ label: "Материал", value: valueOrDash(listing.cueMaterial) });
      specs.push({
        label: "Состав кия",
        value: valueOrDash(listing.cueComposition),
      });
      specs.push({
        label: "Производитель кия",
        value: valueOrDash(listing.cueManufacturer),
      });
    } else if (equipmentType === "accessory") {
      specs.push({
        label: "Тип аксессуара",
        value: valueOrDash(listing.accessoryType),
      });
    }
  } else if (category === "coach") {
    specs.push({
      label: "Опыт специалиста",
      value: valueOrDash(listing.experience),
    });
    specs.push({
      label: "Квалификация / звание",
      value: valueOrDash(listing.qualification),
    });
  } else if (category === "master") {
    specs.push({
      label: "Опыт специалиста",
      value: valueOrDash(listing.experience),
    });
    specs.push({ label: "Тип услуги", value: valueOrDash(listing.actionType) });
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
        const response = await fetch(`/api/announcements/${id}`, {
          method: "GET",
          cache: "no-store",
        });
        if (!response.ok) {
          // Если API не отвечает, используем данные из announcementSeed.ts
          const seedItem = ANNOUNCEMENT_LIST_SEED.find(item => String(item.id) === id);
          if (seedItem && !cancelled) {
            setListing({
              id: String(seedItem.id),
              title: seedItem.title,
              category: seedItem.categoryLabel.split(' / ')[0] || "Оборудование",
              subcategory: seedItem.categoryLabel.split(' / ')[1] || "Кий",
              condition: seedItem.condition === "used" ? "Б/у" : "Новое",
              price: seedItem.priceLabel,
              priceType: "fixed",
              city: seedItem.city,
              publishedAt: seedItem.publishedAt,
              description: seedItem.description,
              contactName: "Контактное лицо",
              phone: "+7 777 123 45 67",
              photos: seedItem.imageUrl ? [seedItem.imageUrl] : listingFallback.photos,
              equipmentType: seedItem.categoryLabel.split(' / ')[1] || "Кий",
              experience: "",
              qualification: "",
              actionType: "",
              ballDiameter: "",
              ballMaterial: "",
              ballNumbering: "",
              cueBallColor: "",
              cueBallDiameter: "",
              tableManufacturer: "",
              tableSize: "",
              tableMaterial: "",
              tableSlabThickness: "",
              furnitureType: "",
              cueView: "",
              cueTrimming: "",
              cueMaterial: "",
              cueComposition: "",
              cueManufacturer: "",
              accessoryType: "",
            });
          }
          return;
        }
        const payload = await response.json();
        const row = payload?.item ?? payload;
        if (!row || cancelled) return;
        setListing({
          id: String(row.id ?? id),
          title: String(row.title ?? listingFallback.title),
          category: String(row.category ?? listingFallback.category),
          subcategory: String(
            row.subcategory ?? row.equipment_type ?? listingFallback.subcategory,
          ),
          condition: String(row.condition ?? listingFallback.condition),
          price: String(row.priceLabel ?? row.price ?? listingFallback.price),
          priceType: String(row.price_type ?? row.priceType ?? listingFallback.priceType),
          city: String(row.city ?? listingFallback.city),
          publishedAt: String(row.publishedAt ?? row.published_at ?? listingFallback.publishedAt),
          description: String(row.description ?? listingFallback.description),
          contactName: String(row.contactName ?? row.contact_name ?? listingFallback.contactName),
          phone: String(row.phone ?? listingFallback.phone),
          photos: Array.isArray(row.photos) && row.photos.length > 0 ? row.photos : listingFallback.photos,
          equipmentType: String(
            row.equipment_type ?? row.equipmentType ?? listingFallback.equipmentType,
          ),
          experience: String(row.experience ?? ""),
          qualification: String(row.qualification ?? ""),
          actionType: String(row.action_type ?? row.actionType ?? ""),
          ballDiameter: String(row.ball_diameter ?? row.ballDiameter ?? ""),
          ballMaterial: String(row.ball_material ?? row.ballMaterial ?? ""),
          ballNumbering: String(row.ball_numbering ?? row.ballNumbering ?? ""),
          cueBallColor: String(row.cue_ball_color ?? row.cueBallColor ?? ""),
          cueBallDiameter: String(row.cue_ball_diameter ?? row.cueBallDiameter ?? ""),
          tableManufacturer: String(
            row.table_manufacturer ?? row.tableManufacturer ?? "",
          ),
          tableSize: String(row.table_size ?? row.tableSize ?? ""),
          tableMaterial: String(row.table_material ?? row.tableMaterial ?? ""),
          tableSlabThickness: String(
            row.table_slab_thickness ?? row.tableSlabThickness ?? "",
          ),
          furnitureType: String(row.furniture_type ?? row.furnitureType ?? ""),
          cueView: String(row.cue_view ?? row.cueView ?? ""),
          cueTrimming: String(row.cue_trimming ?? row.cueTrimming ?? ""),
          cueMaterial: String(row.cue_material ?? row.cueMaterial ?? ""),
          cueComposition: String(row.cue_composition ?? row.cueComposition ?? ""),
          cueManufacturer: String(
            row.cue_manufacturer ?? row.cueManufacturer ?? "",
          ),
          accessoryType: String(row.accessory_type ?? row.accessoryType ?? ""),
        });
      } catch {
        // Если произошла ошибка, также используем данные из announcementSeed.ts
        const seedItem = ANNOUNCEMENT_LIST_SEED.find(item => String(item.id) === id);
        if (seedItem && !cancelled) {
          setListing({
            id: String(seedItem.id),
            title: seedItem.title,
            category: seedItem.categoryLabel.split(' / ')[0] || "Оборудование",
            subcategory: seedItem.categoryLabel.split(' / ')[1] || "Кий",
            condition: seedItem.condition === "used" ? "Б/у" : "Новое",
            price: seedItem.priceLabel,
            priceType: "fixed",
            city: seedItem.city,
            publishedAt: seedItem.publishedAt,
            description: seedItem.description,
            contactName: "Контактное лицо",
            phone: "+7 777 123 45 67",
            photos: seedItem.imageUrl ? [seedItem.imageUrl] : listingFallback.photos,
            equipmentType: seedItem.categoryLabel.split(' / ')[1] || "Кий",
            experience: "",
            qualification: "",
            actionType: "",
            ballDiameter: "",
            ballMaterial: "",
            ballNumbering: "",
            cueBallColor: "",
            cueBallDiameter: "",
            tableManufacturer: "",
            tableSize: "",
            tableMaterial: "",
            tableSlabThickness: "",
            furnitureType: "",
            cueView: "",
            cueTrimming: "",
            cueMaterial: "",
            cueComposition: "",
            cueManufacturer: "",
            accessoryType: "",
          });
        }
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
