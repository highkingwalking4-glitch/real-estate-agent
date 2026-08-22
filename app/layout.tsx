import type { Metadata } from "next";
import { Toaster } from "sonner";
import "./globals.css";

export const metadata: Metadata = {
  title: "不動産登記申請支援システム",
  description: "不動産売買原因による所有権移転登記・抵当権設定登記の申請作成を補助するWebアプリケーション",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ja" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-surface-muted">
        {children}
        <Toaster position="top-center" richColors closeButton />
      </body>
    </html>
  );
}
