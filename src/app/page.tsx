"use client";
import Checkbox from "@/components/Сheckbox";
import Input from "@/components/InputComponent";
import PrimaryButton from "@/components/PrimaryButton";

export default function MainPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <main className="flex-1 p-6">
        <section className="card max-w-[520px] flex flex-col gap-4">
          <p>ПРИВЕТ ОЛЕГ</p>
          <Input label="Название турнира" placeholder="Введите название" />
          <Checkbox label="Я согласен с правилами" />
          <PrimaryButton text="Создать турнир" width="100%" />
        </section>
      </main>
    </div>
  );
}
