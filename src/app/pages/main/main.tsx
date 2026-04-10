import Checkbox from "@/app/components/checkbox";
import Footer from "@/app/components/footer";
import Header from "@/app/components/header";
import Input from "@/app/components/input";
import PrimaryButton from "@/app/components/primaryBtn";

export default function MainPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 p-6">
        <section className="card max-w-[520px] flex flex-col gap-4">
          <p>ПРИВЕТ ОЛЕГ</p>
          <Input label="Название турнира" placeholder="Введите название" />
          <Checkbox label="Я согласен с правилами" />
          <PrimaryButton text="Создать турнир" width="100%" />
        </section>
      </main>

      <Footer />
    </div>
  );
}
