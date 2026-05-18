import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: '装修避坑指南 API',
  description: 'Renovation Pitfalls API Server',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  )
}
