import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Deal Command',
  description: 'Hotel Investment Operating System',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="dark">
      <body className="bg-bg-primary font-sans text-text-primary antialiased">
        {children}
      </body>
    </html>
  )
}
