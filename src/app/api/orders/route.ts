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

    const orders = await prisma.order.findMany({
      where,
      include: {
        items: { include: { product: true } },
        user: { select: { id: true, email: true, name: true } },
      },
      orderBy: { createdAt: "desc" },
    })

    return NextResponse.json(orders)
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

    const { items, paymentMethod, total } = await req.json()

    // التحقق من المحفظة إذا كان الدفع من المحفظة
    if (paymentMethod === "wallet") {
      const user = await prisma.user.findUnique({ where: { id: payload.id as string } })
      if (!user || user.wallet < total) {
        return NextResponse.json({ error: "رصيد المحفظة غير كافٍ" }, { status: 400 })
      }

      // خصم من المحفظة
      await prisma.user.update({
        where: { id: payload.id as string },
        data: { wallet: { decrement: total } },
      })
    }

    const order = await prisma.order.create({
      data: {
        userId: payload.id as string,
        status: paymentMethod === "wallet" ? "completed" : "pending",
        total,
        paymentMethod,
        items: {
          create: items.map((item: any) => ({
            productId: item.productId,
            price: item.price,
            quantity: item.quantity,
          })),
        },
      },
      include: {
        items: { include: { product: true } },
      },
    })

    return NextResponse.json(order)
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: "حدث خطأ" }, { status: 500 })
  }
}
