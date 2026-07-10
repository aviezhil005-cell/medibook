'use server'

import { prisma } from '@/lib/prisma'
import { createSession, deleteSession } from '@/lib/session'
import bcrypt from 'bcryptjs'
import { redirect } from 'next/navigation'
import { z } from 'zod'

// ─── Schemas ──────────────────────────────────────────────────────────────────

const RegisterSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.email('Please enter a valid email'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Must contain at least one uppercase letter')
    .regex(/[0-9]/, 'Must contain at least one number'),
})

const LoginSchema = z.object({
  email: z.email('Invalid email'),
  password: z.string().min(1, 'Password is required'),
})

export type AuthState = {
  errors?: Record<string, string[]>
  message?: string
}

// ─── Register ─────────────────────────────────────────────────────────────────

export async function register(
  _prevState: AuthState | undefined,
  formData: FormData
): Promise<AuthState> {
  const raw = {
    name: formData.get('name') as string,
    email: formData.get('email') as string,
    password: formData.get('password') as string,
  }

  const parsed = RegisterSchema.safeParse(raw)
  if (!parsed.success) {
    return { errors: parsed.error.flatten().fieldErrors as Record<string, string[]> }
  }

  const { name, email, password } = parsed.data

  const existing = await prisma.user.findUnique({ where: { email } })
  if (existing) {
    return { errors: { email: ['An account with this email already exists'] } }
  }

  const passwordHash = await bcrypt.hash(password, 12)
  const user = await prisma.user.create({
    data: { name, email, passwordHash, role: 'PATIENT' },
  })

  await createSession({ userId: user.id, role: user.role, name: user.name, email: user.email })
  redirect('/doctors')
}

// ─── Login ────────────────────────────────────────────────────────────────────

export async function login(
  _prevState: AuthState | undefined,
  formData: FormData
): Promise<AuthState> {
  const raw = {
    email: formData.get('email') as string,
    password: formData.get('password') as string,
  }

  const parsed = LoginSchema.safeParse(raw)
  if (!parsed.success) {
    return { errors: parsed.error.flatten().fieldErrors as Record<string, string[]> }
  }

  const { email, password } = parsed.data

  const user = await prisma.user.findUnique({ where: { email } })
  if (!user) {
    return { errors: { email: ['No account found with this email'] } }
  }

  const valid = await bcrypt.compare(password, user.passwordHash)
  if (!valid) {
    return { errors: { password: ['Incorrect password'] } }
  }

  await createSession({ userId: user.id, role: user.role, name: user.name, email: user.email })

  if (user.role === 'ADMIN') redirect('/admin')
  if (user.role === 'DOCTOR') redirect('/dashboard')
  redirect('/doctors')
}

// ─── Logout ───────────────────────────────────────────────────────────────────

export async function logout() {
  await deleteSession()
  redirect('/login')
}
