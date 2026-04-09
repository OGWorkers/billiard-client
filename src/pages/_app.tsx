import type { AppProps } from "next/app";
import "@/style/variables.css";
import "@/style/global.css";
import "@/style/Header.css";
import "@/style/ClubCard.css";
import "@/style/ClubPage.css";
import "@/style/PlayerCard.css";
import "@/style/PlayerTable.css";
import "@/style/SearchInput.css";
import "@/style/PlayerProfile.css";
import "@/style/GenderFilter.css";

export default function App({ Component, pageProps }: AppProps) {
  return <Component {...pageProps} />;
}
