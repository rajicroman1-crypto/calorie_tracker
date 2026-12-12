import type { ReactNode } from "react";
import { Navigation } from "@/components/Navigation";

export const metadata = {
  title: "Clorie Tracker",
  description: "Povezivanje kalorija, hrane, vode i cilja za zdravlje.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="hr">
      <body>
        <Navigation />
        {children}
      </body>
    </html>
  );
}
