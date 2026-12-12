import type { ReactNode } from "react";

export const metadata = {
  title: "Clorie Tracker",
  description: "Povezivanje kalorija, hrane, vode i cilja za zdravlje.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="hr">
      <body>{children}</body>
    </html>
  );
}
