import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { hashPassword, verifyPassword, createToken } from "@/lib/auth"

function generateReferralCode(): string {
  return Math.random().toString(36).substring(2, 8).toUpperCase()
}

export async function POST(req: NextRequest) {
  try {
    const { action, email, password, name, referralCode } = await req.json()

    if (action === "register") {
      const existing = await prisma.user.findUnique({ where: { email } })
      if (existing) {
        return NextResponse.json({ error: "البريد مستخدم بالفعل" }, { status: 400 })
      }

      let referredBy = null
      if (referralCode) {
        const referrer = await prisma.user.findUnique({ where: { referralCode } })
        if (referrer) {
          referredBy = referrer.id
        }
      }

      let newReferralCode = generateReferralCode()
      while (await prisma.user.findUnique({ where: { referralCode: newReferralCode } })) {
        newReferralCode = generateReferralCode()
      }

      const hashed = await hashPassword(password)

      // كل شخص يسجل هو عميل فقط - لا يوجد خيار مشرف
      const user = await prisma.user.create({
        data: { 
          email, 
          password: hashed, 
          name, 
          role: "user", // دائماً عميل
          wallet: 0,
          referralCode: newReferralCode,
          referredBy,
        },
      })

      if (referredBy) {
        await prisma.referral.create({
          data: {
            referrerId: referredBy,
            referredEmail: email,
            referredName: name,
          },
        })
      }

      const token = await createToken({ id: user.id, email: user.email, role: user.role })
      return NextResponse.json({ 
        token, 
        user: { 
          id: user.id, 
          email, 
          name, 
          role: "user", 
          wallet: 0,
          referralCode: newReferralCode,
          referredBy,
        } 
      })
    }

    if (action === "login") {
      const user = await prisma.user.findUnique({ where: { email } })
      if (!user) {
        return NextResponse.json({ error: "بيانات الدخول غير صحيحة" }, { status: 400 })
      }

      const valid = await verifyPassword(password, user.password)
      if (!valid) {
        return NextResponse.json({ error: "بيانات الدخول غير صحيحة" }, { status: 400 })
      }

      const token = await createToken({ id: user.id, email: user.email, role: user.role })
      return NextResponse.json({
        token,
        user: { 
          id: user.id, 
          email, 
          name: user.name, 
          role: user.role, 
          wallet: user.wallet,
          referralCode: user.referralCode,
          referredBy: user.referredBy,
        },
      })
    }

    return NextResponse.json({ error: "إجراء غير معروف" }, { status: 400 })
  } catch (error) {
    return NextResponse.json({ error: "حدث خطأ" }, { status: 500 })
  }
}
