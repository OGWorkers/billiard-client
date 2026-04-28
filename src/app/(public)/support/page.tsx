"use client";

import { motion } from "motion/react";
import { ArrowRight, Heart, CreditCard } from "lucide-react";
import PrimaryArrowButton from "@/components/button/PrimaryArrowButton";
import AppSectionBandFresh from "@/components/layout/AppSectionBandFresh";
import "./SupportPage.css";

const sponsors = [
  { name: "Попов Дмитрий Андреевич", amount: 1200, comment: "" },
  { name: "Степанова Ольга", amount: 100, comment: "" },
  { name: "Pukhanov Dmitry", amount: 100, comment: "" },
  { name: "Бедов Иван", amount: 100, comment: "" },
  { name: "Кривова Арина", amount: 100, comment: "" },
  { name: "Куликов Александр", amount: 100, comment: "" },
  { name: "Гусев Дмитрий", amount: 500, comment: "" },
  { name: "Нарыжный Архип", amount: 100, comment: "" },
  { name: "Павловский Руслан", amount: 100, comment: "" },
  { name: "Андреев Дмитрий", amount: 2000, comment: "" },
  { name: "Шестаков Всеволод", amount: 200, comment: "" },
  { name: "Булочкин Павел", amount: 100, comment: "" },
  { name: "Нагорный Богдан", amount: 100, comment: "" },
  { name: "Демьяненко Виталий", amount: 100, comment: "" },
  { name: "Венедиктов Андрей", amount: 100, comment: "" },
  { name: "Тесля Анатолий", amount: 100, comment: "" },
  { name: "Радаев Дмитрий", amount: 100, comment: "" },
  { name: "Смирнов Юрий", amount: 500, comment: "" },
  { name: "Зайков Евгений", amount: 700, comment: "" },
  { name: "Хачатрян Геворг", amount: 100, comment: "" },
  { name: "Tretyakov Nazar", amount: 100, comment: "" },
  { name: "Осокин Кирилл", amount: 200, comment: "" },
  { name: "Слепченков Фёдор", amount: 300, comment: "" },
  { name: "Сепелев Сергей", amount: 100, comment: "" },
  { name: "Делидов Глеб", amount: 200, comment: "" },
  { name: "Zhdanov Vitaly", amount: 500, comment: "" },
  { name: "Жиряков Владимир", amount: 1200, comment: "Всем добра!" },
  { name: "Кабыкин Александр", amount: 100, comment: "" },
  { name: "Толченов Владимир", amount: 500, comment: "На развитие проекта" },
  { name: "Кращенко Александр", amount: 100, comment: "" },
  { name: "Медведев Роман", amount: 100, comment: "" },
  { name: "Пыдин Лев", amount: 100, comment: "" },
  { name: "Мхитарян Валерий", amount: 100, comment: "" },
  { name: "Гаврилин Дмитрий", amount: 100, comment: "" },
  { name: "Ермаков Михаил", amount: 500, comment: "" },
  { name: "Шерегеда Константин Константин", amount: 100, comment: "" },
  { name: "User #63212", amount: 100, comment: "" },
  { name: "Полищук Максим", amount: 100, comment: "" },
  { name: "Zavirkin Viktor", amount: 100, comment: "" },
  { name: "Жиганов Василий", amount: 100, comment: "" },
  { name: "Флёров Павел", amount: 600, comment: "" },
  { name: "Сергей Малеваный", amount: 100, comment: "" },
  { name: "Корнева Наталия", amount: 100, comment: "" },
  { name: "Kelly RK", amount: 1000, comment: "" },
  { name: "Медведева Ирина", amount: 300, comment: "" },
  { name: "Bykov Okeg", amount: 100, comment: "" },
  { name: "Петров Дмитрий", amount: 100, comment: "" },
  { name: "Gaponenko Artem", amount: 100, comment: "" },
  { name: "Быков Дмитрий", amount: 100, comment: "" },
  { name: "Тугбаев Илья", amount: 300, comment: "" },
  { name: "Сапаров Тимур", amount: 200, comment: "" },
  { name: "Петров Данил", amount: 100, comment: "" },
  { name: "Денис Берсенев", amount: 100, comment: "" },
  { name: "Солодилов Николай", amount: 200, comment: "" },
  { name: "Карпов Евгений", amount: 100, comment: "" },
  { name: "Щеглов Алексей", amount: 100, comment: "" },
  { name: "Ismailov Marcel", amount: 200, comment: "" },
  { name: "Иосько Кирилл", amount: 200, comment: "" },
  { name: "Карева Елена", amount: 200, comment: "" },
  { name: "Урбанович Кирилл", amount: 100, comment: "хороший сайт!" },
  { name: "Деганов Андрей", amount: 100, comment: "" },
  { name: "Голиус Иван", amount: 100, comment: "" },
  { name: "Попов Дмитрий", amount: 1200, comment: "" },
  { name: "Катуар Дмитрий", amount: 100, comment: "За школу Катуар" },
  { name: "Бурыкин Андрей", amount: 1200, comment: "Спасибо! Все удобно и интуитивно понятно." },
  { name: "Бунаков Андрей", amount: 100, comment: "" },
  { name: "Лукашов Сергей", amount: 100, comment: "" },
  { name: "Ващенко Владлен", amount: 200, comment: "" },
  { name: "Бондаренко Даниил", amount: 100, comment: "" },
  { name: "Сухоруков Юрий", amount: 1000, comment: "" },
  { name: "Тамбовцев Андрей", amount: 100, comment: "" },
  { name: "Смирнова Елена", amount: 100, comment: "" },
  { name: "Русакова Вероника", amount: 100, comment: "" },
  { name: "Шагаева Алина", amount: 300, comment: "Вован чемпион!" },
  { name: "Могильных Иван", amount: 100, comment: "" },
  { name: "Волонтер Турнира", amount: 300, comment: "" },
  { name: "Мартынковская Мария", amount: 100, comment: "" },
  { name: "Бакиров Омурбек", amount: 100, comment: "" },
  { name: "nosochenko konstantin", amount: 100, comment: "" },
  { name: "Сазонов Арсений", amount: 100, comment: "" },
  { name: "Саввин Вячеслав", amount: 100, comment: "" },
  { name: "Макаров Захар", amount: 100, comment: "" },
  { name: "Zimina Elena", amount: 100, comment: "" },
  { name: "SIMONOV ANDREY", amount: 100, comment: "" },
  { name: "Королев Андрей", amount: 300, comment: "Отличный сайт! Болеем за Алину Королеву!" },
  { name: "Шалагин Максим", amount: 100, comment: "" },
  { name: "Дудаков Константин", amount: 100, comment: "" },
  { name: "Архипов Олег", amount: 100, comment: "" },
  { name: "Петросян Андрей", amount: 100, comment: "" },
  { name: "к наталья", amount: 100, comment: "" },
  { name: "Соколов Максим", amount: 100, comment: "" },
  { name: "Головин Евгений", amount: 500, comment: "" },
  { name: "Кутицкий Андрей", amount: 100, comment: "" },
  { name: "Матюнин Александр", amount: 100, comment: "" },
  { name: "Мютт Никита", amount: 100, comment: "" },
  { name: "Капустина Людмила", amount: 100, comment: "" },
  { name: "Булавцева Полина", amount: 200, comment: "" },
  { name: "Водовозов Павел", amount: 300, comment: "" },
  { name: "Соркомов Прокопий", amount: 100, comment: "" },
  { name: "Шакин Александр", amount: 100, comment: "" },
];

export default function SupportPage() {
  const totalAmount = sponsors.reduce((sum, sponsor) => sum + sponsor.amount, 0);

  return (
    <main className="page-shell">
      <div className="page-shell__wrap max-w w-full">
        <AppSectionBandFresh
          greenTitle="Поддержка проекта"
          title="Спонсоры"
          type="support"
          icon={Heart}
          filters={false}
          clubsCount={sponsors.length}
          manager={false}
        />

        <div className="support-content">
        <motion.div
          className="support-sponsors"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h2 className="support-sponsors__title">Наши спонсоры</h2>
          <div className="support-sponsors__grid">
            {sponsors.map((sponsor, index) => (
              <div key={index} className="support-sponsor-card">
                <div className="support-sponsor__info">
                  <h3 className="support-sponsor__name">{sponsor.name}</h3>
                  <p className="support-sponsor__amount">{sponsor.amount.toLocaleString()} ₽</p>
                </div>
                {sponsor.comment && (
                  <p className="support-sponsor__comment">{sponsor.comment}</p>
                )}
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div
          className="support-payment"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: "easeOut", delay: 0.2 }}
        >
          <div className="support-payment__card card-surface">
            <div className="support-payment__header">
              <CreditCard className="support-payment__icon" />
              <h2 className="support-payment__title">Платежные реквизиты</h2>
            </div>
            
            <div className="payment-form">
              <div className="payment-form__company">
                <label>Компания: ООО "БИЛЬЯРД-СЕРВИС"</label>
              </div>
              
              <div className="payment-form__row">
                <div className="payment-form__group">
                  <label>ИНН: 7712345678</label>
                </div>
                <div className="payment-form__group">
                  <label>КПП: 771001001</label>
                </div>
              </div>
              
              <div className="payment-form__group">
                <label>ОГРН: 1237700123456</label>
              </div>
              
              <div className="payment-form__group">
                <label>Юридический адрес: 125009, г. Москва, Пресненская набережная, д. 12, офис 501</label>
              </div>
              
              <div className="payment-form__group">
                <label>Банк: ПАО СБЕРБАНК</label>
              </div>
              
              <div className="payment-form__row">
                <div className="payment-form__group">
                  <label>БИК: 044525225</label>
                </div>
                <div className="payment-form__group">
                  <label>К/с: 30101810400000000225</label>
                </div>
              </div>
              
              <div className="payment-form__group">
                <label>Р/с: 40702810000000123456</label>
              </div>
              
            </div>
          </div>
        </motion.div>
      </div>

      <motion.div
        className="support-cta"
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: "easeOut", delay: 0.3 }}
      >
      </motion.div>
      </div>
    </main>
  );
}
