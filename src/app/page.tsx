"use client";

import "./home.css";
import { useRouter } from "next/navigation";
import HeroSection from "@/components/page/HeroSection"

export default function MainPage() {
  const router = useRouter();

  return (
    <main className="home">
      <div className="home__wrap max-w w-full">
        <HeroSection />
      </div>
    </main>
  );
}
