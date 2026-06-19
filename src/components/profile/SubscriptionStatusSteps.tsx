"use client";

import type { SubscriptionPageView } from "@/types/subscription";

type Props = {
  view: SubscriptionPageView;
  plan?: "trial" | "paid" | null;
};

const STEPS = [
  { key: "data", label: "Проверка данных" },
  { key: "payment", label: "Оплата по QR" },
  { key: "access", label: "Доступ организатора" },
] as const;

function stepState(
  stepKey: (typeof STEPS)[number]["key"],
  view: SubscriptionPageView,
): "done" | "current" | "upcoming" {
  const order: SubscriptionPageView[] = [
    "application_form",
    "pending_review",
    "awaiting_payment",
    "payment_pending",
    "payment_rejected",
    "renewal",
    "active",
  ];
  const viewIndex = order.indexOf(view);

  if (stepKey === "data") {
    if (viewIndex >= order.indexOf("awaiting_payment")) return "done";
    if (view === "pending_review" || view === "application_form") return "current";
    return view === "active" ? "done" : "current";
  }

  if (stepKey === "payment") {
    if (view === "active") return "done";
    if (
      view === "awaiting_payment" ||
      view === "payment_pending" ||
      view === "payment_rejected" ||
      view === "renewal"
    ) {
      return "current";
    }
    return "upcoming";
  }

  if (view === "active") return "done";
  return "upcoming";
}

export default function SubscriptionStatusSteps({ view, plan }: Props) {
  if (view === "application_form" || view === "active") return null;

  const steps = plan === "trial" ? STEPS.filter((step) => step.key !== "payment") : STEPS;

  return (
    <ol className="subscription-page__success-steps subscription-status-steps">
      {steps.map((step, index) => {
        const state = stepState(step.key, view);
        return (
          <li
            key={step.key}
            className={`subscription-page__success-step${
              state === "done"
                ? " subscription-page__success-step--done"
                : state === "current"
                  ? " subscription-page__success-step--current"
                  : ""
            }`}
          >
            <span className="subscription-page__success-step-num">{index + 1}</span>
            <span className="subscription-page__success-step-text">{step.label}</span>
          </li>
        );
      })}
    </ol>
  );
}
