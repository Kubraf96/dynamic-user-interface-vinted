import { Arimo, Caprasimo, Geist, Geist_Mono, Inter } from "next/font/google";
import Header from "@/components/Header";
import BottomNav from "@/components/BottomNav";
import PhoneFrame from "@/components/PhoneFrame";
import LoadingScreen from "@/components/LoadingScreen";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

// Display font for "Året der gik": a free version of Cooper Black, which needs a paid licence on the web
const caprasimo = Caprasimo({
  variable: "--font-cooper",
  weight: "400",
  subsets: ["latin"],
});

const arimo = Arimo({
  variable: "--font-arimo",
  subsets: ["latin"],
});

export const metadata = {
  title: "Dynamic User Interface Examen - Vinted App",
  description: "A school project for the Dynamic User Interface course, simulating a Vinted-like application made memorable without breaking it.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} ${inter.variable} ${caprasimo.variable} ${arimo.variable}`}>
      <body>
        <PhoneFrame>
          <LoadingScreen />
          <Header title="Mine ordrer" showArrow />
          {children}
          <BottomNav />
        </PhoneFrame>
      </body>
    </html>
  );
}
