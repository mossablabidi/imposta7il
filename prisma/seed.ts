import { PrismaClient } from "@prisma/client"
import bcrypt from "bcryptjs"

const prisma = new PrismaClient()

function generateReferralCode(): string {
  return Math.random().toString(36).substring(2, 8).toUpperCase()
}

async function main() {
  const adminPass = await bcrypt.hash("admin123", 10)
  const adminCode = generateReferralCode()

  await prisma.user.upsert({
    where: { email: "admin@store.com" },
    update: {},
    create: {
      email: "admin@store.com",
      password: adminPass,
      name: "المشرف",
      role: "admin",
      wallet: 0,
      referralCode: adminCode,
    },
  })

  const userPass = await bcrypt.hash("user123", 10)
  const userCode = generateReferralCode()

  await prisma.user.upsert({
    where: { email: "user@example.com" },
    update: {},
    create: {
      email: "user@example.com",
      password: userPass,
      name: "عميل تجريبي",
      role: "user",
      wallet: 100,
      referralCode: userCode,
    },
  })

  const products = [
    { name: "قالب موقع إلكتروني احترافي", description: "قالب HTML/CSS متجاوب بتصميم عصري", price: 49.99, image: "/products/template1.jpg", category: "templates" },
    { name: "دورة تعلم البرمجة للمبتدئين", description: "20 فيديو تعليمي + ملفات تدريبية", price: 99.99, image: "/products/course1.jpg", category: "courses" },
    { name: "باقة تصاميم سوشيال ميديا", description: "50 تصميم جاهز لـ Instagram و Facebook", price: 29.99, image: "/products/design1.jpg", category: "designs" },
    { name: "كتاب الإلكتروني: ريادة الأعمال", description: "150 صفحة من النصائح العملية", price: 19.99, image: "/products/ebook1.jpg", category: "ebooks" },
  ]

  for (const p of products) {
    await prisma.product.create({ data: p })
  }

  const methods = [
    { name: "باي بال", details: "paypal@store.com" },
    { name: "حوالة بنكية", details: "Bank: Example Bank, Account: 123456789" },
    { name: "واتساب", details: "+966501234567" },
  ]

  for (const m of methods) {
    await prisma.paymentMethod.create({ data: m })
  }

  console.log("✅ تم إنشاء البيانات التجريبية")
  console.log(`Admin Referral Code: ${adminCode}`)
  console.log(`User Referral Code: ${userCode}`)
}

main()
  .catch((e) => console.error(e))
  .finally(() => prisma.$disconnect())
