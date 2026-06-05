import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { verifyToken } from "@/lib/auth"

export async function POST(req: NextRequest) {
  try {
    const token = req.headers.get("authorization")?.replace("Bearer ", "")
    if (!token) return NextResponse.json({ error: "غير مصرح" }, { status: 401 })

    const payload = await verifyToken(token)
    if (!payload || payload.role !== "admin") {
      return NextResponse.json({ error: "غير مصرح" }, { status: 403 })
    }

    const { userId, amount } = await req.json()
    const user = await prisma.user.update({
      where: { id: userId },
      data: { wallet: { increment: amount } },
    })

    return NextResponse.json(user)
  } catch {
    return NextResponse.json({ error: "حدث خطأ" }, { status: 500 })
  }
}
