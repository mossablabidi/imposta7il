import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { verifyToken } from "@/lib/auth"

export async function GET(req: NextRequest) {
  try {
    const token = req.headers.get("authorization")?.replace("Bearer ", "")
    if (!token) return NextResponse.json({ error: "غير مصرح" }, { status: 401 })

    const payload = await verifyToken(token)
    if (!payload) return NextResponse.json({ error: "غير مصرح" }, { status: 401 })

    const userId = payload.id as string

    const referrals = await prisma.referral.findMany({
      where: { referrerId: userId },
      include: { earnings: true },
      orderBy: { createdAt: "desc" },
    })

    const totalEarnings = referrals.reduce((sum, ref) => 
      sum + ref.earnings.reduce((eSum, e) => eSum + e.amount, 0), 0
    )

    return NextResponse.json({
      totalReferrals: referrals.length,
      totalEarnings,
      referrals,
    })
  } catch {
    return NextResponse.json({ error: "حدث خطأ" }, { status: 500 })
  }
}
