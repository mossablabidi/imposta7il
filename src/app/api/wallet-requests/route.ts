import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { verifyToken } from "@/lib/auth"

export async function GET(req: NextRequest) {
  try {
    const token = req.headers.get("authorization")?.replace("Bearer ", "")
    if (!token) return NextResponse.json({ error: "غير مصرح" }, { status: 401 })

    const payload = await verifyToken(token)
    if (!payload) return NextResponse.json({ error: "غير مصرح" }, { status: 401 })

    const where = payload.role === "admin" ? {} : { userId: payload.id as string }

    const requests = await prisma.walletRequest.findMany({
      where,
      include: { user: { select: { id: true, email: true, name: true } } },
      orderBy: { createdAt: "desc" },
    })

    return NextResponse.json(requests)
  } catch {
    return NextResponse.json({ error: "حدث خطأ" }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const token = req.headers.get("authorization")?.replace("Bearer ", "")
    if (!token) return NextResponse.json({ error: "غير مصرح" }, { status: 401 })

    const payload = await verifyToken(token)
    if (!payload) return NextResponse.json({ error: "غير مصرح" }, { status: 401 })

    const { amount, paymentMethod, proofImage, notes } = await req.json()

    const request = await prisma.walletRequest.create({
      data: {
        userId: payload.id as string,
        amount: parseFloat(amount),
        paymentMethod,
        proofImage: proofImage || null,
        notes: notes || null,
        status: "pending",
      },
      include: {
        user: { select: { id: true, email: true, name: true } },
      },
    })

    return NextResponse.json(request)
  } catch {
    return NextResponse.json({ error: "حدث خطأ" }, { status: 500 })
  }
}
