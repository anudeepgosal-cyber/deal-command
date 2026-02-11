'use client'

import { Phone, Mail } from 'lucide-react'

export function DialLink({
  phone,
  className = '',
  showIcon = true,
  children,
}: {
  phone: string
  className?: string
  showIcon?: boolean
  children?: React.ReactNode
}) {
  const cleaned = phone.replace(/[^\d+]/g, '')
  return (
    <a
      href={`tel:${cleaned}`}
      className={`inline-flex items-center gap-1 text-blue transition hover:opacity-80 ${className}`}
      title={`Call ${phone}`}
    >
      {showIcon && <Phone size={12} />}
      {children || phone}
    </a>
  )
}

export function EmailLink({
  email,
  subject,
  className = '',
  showIcon = true,
  children,
}: {
  email: string
  subject?: string
  className?: string
  showIcon?: boolean
  children?: React.ReactNode
}) {
  const href = subject
    ? `mailto:${email}?subject=${encodeURIComponent(subject)}`
    : `mailto:${email}`
  return (
    <a
      href={href}
      className={`inline-flex items-center gap-1 text-navy transition hover:opacity-80 ${className}`}
      title={`Email ${email}`}
    >
      {showIcon && <Mail size={12} />}
      {children || email}
    </a>
  )
}
