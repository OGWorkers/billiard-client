"use client";

import "./home.css";
import Link from "next/link";
import { useRouter } from "next/navigation";
import InfoCard from "@/components/card/InfoCard";
import PrimaryButton from "@/components/button/PrimaryButton";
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
