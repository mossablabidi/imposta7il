"use client"

import Link from "next/link"
import Image from "next/image"
import SocialLinks from "./SocialLinks"

export default function Footer() {
  return (
    <footer className="bg-slate-900 text-white mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
          <div>
            <div className="flex items-center gap-3 mb-6">
              <div className="relative w-16 h-16">
                <Image src="/logo.png" alt="Imposta7il" fill className="object-contain" />
              </div>
              <div>
                <h3 className="text-2xl font-bold gradient-text">Imposta7il</h3>
                <p className="text-slate-400 text-sm">متجر الخدمات الرقمية الأول</p>
              </div>
            </div>
            <p className="text-slate-400 text-sm leading-relaxed">
              وجهتك المثالية لشراء المنتجات الرقمية بجودة عالية وأسعار تنافسية. 
              شحن جواهر، شحن ألعاب، متابعين، وخدمات رقمية متنوعة.
            </p>
          </div>

          <div>
            <h4 className="text-lg font-bold mb-6">روابط سريعة</h4>
            <ul className="space-y-3">
              <li><Link href="/" className="text-slate-400 hover:text-white transition">المنتجات</Link></li>
              <li><Link href="/cart" className="text-slate-400 hover:text-white transition">سلة التسوق</Link></li>
              <li><Link href="/wallet" className="text-slate-400 hover:text-white transition">محفظتي</Link></li>
              <li><Link href="/orders" className="text-slate-400 hover:text-white transition">طلباتي</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-lg font-bold mb-6">تواصل معنا</h4>
            <p className="text-slate-400 text-sm mb-6">تابعنا على وسائل التواصل الاجتماعي</p>
            <SocialLinks />
            <div className="mt-6 p-4 bg-slate-800 rounded-xl border border-slate-700">
              <p className="text-sm text-slate-400">للدعم والاستفسارات:</p>
              <p className="text-violet-400 font-bold mt-1">support@imposta7il.com</p>
            </div>
          </div>
        </div>

        <div className="border-t border-slate-800 mt-12 pt-8 text-center">
          <p className="text-slate-500 text-sm">
            © 2026 Imposta7il. جميع الحقوق محفوظة.
          </p>
        </div>
      </div>
    </footer>
  )
}
