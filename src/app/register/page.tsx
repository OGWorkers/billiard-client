"use client";

import { useState } from "react";
import Input from "@/components/InputComponent";
import PrimaryButton from "@/components/PrimaryButton";
import { userService } from "@/services/userService";
import { RegisterRequest } from "@/types/user";

export default function RegisterPage() {
  const [form, setForm] = useState<RegisterRequest>({
    firstName: "",
    lastName: "",
    middleName: "",
    birthDate: "",
    email: "",
    phone: "",
    gender: "",
    city: "",
    password: "",
  });

  const [error, setError] = useState<string | null>(null);

  const setField = (field: keyof RegisterRequest, value: string) => {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleRegister = async () => {
    try {
      setError(null);
      const user = await userService.register(form);
      console.log("Успешная регистрация:", user);
    } catch (e: any) {
      setError(e.message);
    }
  };

  return (
    <div className="wh100 flex flex1 col g-4 center">
      <Input placeholder="Имя" value={form.firstName} onChange={(v) => setField("firstName", v)} />
      <Input placeholder="Фамилия" value={form.lastName} onChange={(v) => setField("lastName", v)} />
      <Input placeholder="Отчество" value={form.middleName} onChange={(v) => setField("middleName", v)} />

      <Input type="date" value={form.birthDate} onChange={(v) => setField("birthDate", v)} />

      <Input type="email" placeholder="Email" value={form.email} onChange={(v) => setField("email", v)} />
      <Input placeholder="Телефон" value={form.phone} onChange={(v) => setField("phone", v)} />

      <Input placeholder="Город" value={form.city} onChange={(v) => setField("city", v)} />
      <Input placeholder="Пол (male/female)" value={form.gender} onChange={(v) => setField("gender", v)} />

      <Input type="password" placeholder="Пароль" value={form.password} onChange={(v) => setField("password", v)} />

      {error && <div style={{ color: "red" }}>{error}</div>}

      <PrimaryButton text="Зарегистрироваться" onClick={handleRegister} />
    </div>
  );
}