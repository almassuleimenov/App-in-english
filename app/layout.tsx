import type { Metadata, Viewport } from "next";
import "@fontsource-variable/jost";
import "@fontsource-variable/source-sans-3";
import { ServiceWorker } from "@/components/ServiceWorker";
import "./globals.css";

const title = "Слова для IELTS";
const description = "1700 английских слов для IELTS на карточках: 17 тем, перевод, транскрипция и примеры. Работает без интернета.";

export const metadata: Metadata = {
  title: { default: title, template: `%s · ${title}` },
  description,
  applicationName: title,
  appleWebApp: { capable: true, title, statusBarStyle: "default" },
  formatDetection: { telephone: false },
  icons: { icon: "/icons/icon-192.png", apple: "/icons/apple-touch-icon.png" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#40a2ea" },
    { media: "(prefers-color-scheme: dark)", color: "#17181a" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ru">
      <body>
        {children}
        <ServiceWorker />
      </body>
    </html>
  );
}
