import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { verifyToken } from "@/lib/auth"

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const token = req.headers.get("authorization")?.replace("Bearer ", "")
    if (!token) return NextResponse.json({ error: "غير مصرح" }, { status: 401 })

    const payload = await verifyToken(token)
    if (!payload || payload.role !== "admin") {
      return NextResponse.json({ error: "غير مصرح" }, { status: 403 })
    }

    const { status, adminNotes } = await req.json()

    const walletReq = await prisma.walletRequest.findUnique({
      where: { id: params.id },
      include: { user: true },
    })

    if (!walletReq) {
      return NextResponse.json({ error: "الطلب غير موجود" }, { status: 404 })
    }

    if (status === "approved" && walletReq.status !== "approved") {
      await prisma.user.update({
        where: { id: walletReq.userId },
        data: { wallet: { increment: walletReq.amount } },
      })

      // Add 10% commission to referrer
      if (walletReq.user.referredBy) {
        const commission = walletReq.amount * 0.10

        await prisma.user.update({
          where: { id: walletReq.user.referredBy },
          data: { wallet: { increment: commission } },
        })

        const referral = await prisma.referral.findFirst({
          where: {
            referrerId: walletReq.user.referredBy,
            referredEmail: walletReq.user.email,
          },
        })

        if (referral) {
          await prisma.referralEarning.create({
            data: {
              referralId: referral.id,
              amount: commission,
              percentage: 10,
              description: `عمولة 10% من شحن ${walletReq.user.email} بمبلغ $${walletReq.amount}`,
            },
          })
        }
      }
    }

    if (status === "rejected" && walletReq.status === "approved") {
      await prisma.user.update({
        where: { id: walletReq.userId },
        data: { wallet: { decrement: walletReq.amount } },
      })
    }

    const updated = await prisma.walletRequest.update({
      where: { id: params.id },
      data: { status, adminNotes: adminNotes || null },
      include: {
        user: { select: { id: true, email: true, name: true } },
      },
    })

    return NextResponse.json(updated)
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: "حدث خطأ" }, { status: 500 })
  }
}
