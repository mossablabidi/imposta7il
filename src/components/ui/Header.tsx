"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import Image from "next/image"
import { ShoppingCart, User, Menu, X, LogOut, Wallet, Gift } from "lucide-react"
import SocialLinks from "./SocialLinks"

interface UserData {
  id: string
  email: string
  name?: string
  role: string
  wallet: number
}

export default function Header() {
  const [user, setUser] = useState<UserData | null>(null)
  const [cartCount, setCartCount] = useState(0)
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const stored = localStorage.getItem("user")
    if (stored) setUser(JSON.parse(stored))

    const updateCart = () => {
      const cart = JSON.parse(localStorage.getItem("cart") || "[]")
      setCartCount(cart.reduce((sum: number, item: any) => sum + item.quantity, 0))
    }
    updateCart()
    window.addEventListener("storage", updateCart)

    const handleScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener("scroll", handleScroll)

    return () => {
      window.removeEventListener("storage", updateCart)
      window.removeEventListener("scroll", handleScroll)
    }
  }, [])

  const logout = () => {
    localStorage.removeItem("token")
    localStorage.removeItem("user")
    setUser(null)
    window.location.href = "/"
  }

  return (
    <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
      scrolled ? "bg-white/90 backdrop-blur-xl shadow-lg" : "bg-transparent"
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          <Link href="/" className="flex items-center gap-3">
            <div className="relative w-12 h-12">
              <Image src="/logo.png" alt="Imposta7il" fill className="object-contain" priority />
            </div>
            <div>
              <h1 className="text-xl font-bold gradient-text">Imposta7il</h1>
              <p className="text-xs text-slate-500 -mt-1">متجر الخدمات الرقمية</p>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-8">
            <Link href="/" className="text-slate-700 hover:text-violet-600 font-medium transition">المنتجات</Link>
            <Link href="/cart" className="text-slate-700 hover:text-violet-600 font-medium transition relative">
              <div className="flex items-center gap-1">
                <ShoppingCart className="w-5 h-5" />
                <span>السلة</span>
                {cartCount > 0 && (
                  <span className="absolute -top-2 -right-3 bg-violet-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
                    {cartCount}
                  </span>
                )}
              </div>
            </Link>
            {user && (
              <Link href="/referral" className="text-slate-700 hover:text-violet-600 font-medium transition flex items-center gap-1">
                <Gift className="w-4 h-4" />
                <span>إحالات</span>
              </Link>
            )}
            {user?.role === "admin" && (
              <Link href="/admin" className="text-violet-600 hover:text-violet-700 font-medium transition">لوحة التحكم</Link>
            )}
          </nav>

          <div className="hidden md:flex items-center gap-4">
            <SocialLinks />
            <div className="w-px h-8 bg-slate-200 mx-2" />
            {user ? (
              <div className="flex items-center gap-3">
                <Link href="/wallet" className="flex items-center gap-1 text-emerald-600 hover:text-emerald-700 bg-emerald-50 px-3 py-2 rounded-xl transition">
                  <Wallet className="w-4 h-4" />
                  <span className="text-sm font-bold">${user.wallet.toFixed(2)}</span>
                </Link>
                <Link href="/orders" className="p-2 text-slate-600 hover:text-violet-600 hover:bg-violet-50 rounded-xl transition">
                  <User className="w-5 h-5" />
                </Link>
                <button onClick={logout} className="p-2 text-slate-600 hover:text-red-600 hover:bg-red-50 rounded-xl transition">
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <div className="flex gap-2">
                <Link href="/login" className="btn-primary text-sm">تسجيل الدخول</Link>
                <Link href="/register" className="btn-secondary text-sm">حساب جديد</Link>
              </div>
            )}
          </div>

          <button className="md:hidden p-2" onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="md:hidden bg-white/95 backdrop-blur-xl border-t shadow-lg">
          <div className="px-4 py-4 space-y-3">
            <Link href="/" className="block py-2 text-slate-700 font-medium">المنتجات</Link>
            <Link href="/cart" className="block py-2 text-slate-700 font-medium">السلة ({cartCount})</Link>
            {user && <Link href="/referral" className="block py-2 text-violet-600 font-medium">إحالاتي</Link>}
            {user?.role === "admin" && <Link href="/admin" className="block py-2 text-violet-600 font-medium">لوحة التحكم</Link>}
            <div className="border-t pt-3"><SocialLinks className="justify-center" /></div>
            {user ? (
              <>
                <Link href="/wallet" className="block py-2 text-emerald-600 font-medium">محفظتي (${user.wallet.toFixed(2)})</Link>
                <Link href="/orders" className="block py-2 text-slate-700 font-medium">طلباتي</Link>
                <Link href="/referral" className="block py-2 text-violet-600 font-medium">إحالاتي</Link>
                <button onClick={logout} className="block py-2 text-red-600 font-medium w-full text-right">تسجيل الخروج</button>
              </>
            ) : (
              <>
                <Link href="/login" className="block py-2 text-violet-600 font-medium">تسجيل الدخول</Link>
                <Link href="/register" className="block py-2 text-violet-600 font-medium">حساب جديد</Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  )
}
