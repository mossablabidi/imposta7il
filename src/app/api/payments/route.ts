import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { verifyToken } from "@/lib/auth"

export async function GET() {
  try {
    const methods = await prisma.paymentMethod.findMany()
    return NextResponse.json(methods)
  } catch {
    return NextResponse.json({ error: "حدث خطأ" }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const token = req.headers.get("authorization")?.replace("Bearer ", "")
    if (!token) return NextResponse.json({ error: "غير مصرح" }, { status: 401 })

    const payload = await verifyToken(token)
    if (!payload || payload.role !== "admin") {
      return NextResponse.json({ error: "غير مصرح" }, { status: 403 })
    }

    const body = await req.json()
    const method = await prisma.paymentMethod.create({ data: body })
    return NextResponse.json(method)
  } catch {
    return NextResponse.json({ error: "حدث خطأ" }, { status: 500 })
  }
}
