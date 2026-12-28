import type { Metadata } from "next"
import "@fontsource-variable/nunito/index.css"
import "./globals.css"

export const metadata: Metadata = {
  title: "Pasture",
  description: "Every pull request on your team is a cow. Watch them move from pen to pen as they get reviewed, fixed and merged.",
  icons: { icon: "/img/cow-side.png" },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
