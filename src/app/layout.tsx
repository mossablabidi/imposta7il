import type { Metadata } from "next"
import "./globals.css"

export const metadata: Metadata = {
  title: "Imposta7il - متجر الخدمات الرقمية الأول",
  description: "وجهتك المثالية لشراء المنتجات الرقمية بجودة عالية. شحن جواهر، ألعاب، متابعين، وخدمات رقمية متنوعة.",
  icons: {
    icon: "/favicon.png",
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="ar" dir="rtl">
      <body className="min-h-screen">{children}</body>
    </html>
  )
}
