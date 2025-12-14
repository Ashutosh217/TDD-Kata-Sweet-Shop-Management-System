import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Sweet Shop Management System',
  description: 'A modern sweet shop management system built with Next.js and Supabase',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}

