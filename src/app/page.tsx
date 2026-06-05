"use client"

import { useState, useEffect } from "react"
import Image from "next/image"
import Header from "@/components/ui/Header"
import Footer from "@/components/ui/Footer"
import ProductCard from "@/components/ui/ProductCard"
import SocialLinks from "@/components/ui/SocialLinks"
import { Product } from "@/types"
import { Search, Sparkles, Zap, Shield, Headphones, ArrowDown, Star } from "lucide-react"

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([])
  const [filtered, setFiltered] = useState<Product[]>([])
  const [search, setSearch] = useState("")
  const [category, setCategory] = useState("all")
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch("/api/products")
      .then((r) => r.json())
      .then((data) => {
        setProducts(data)
        setFiltered(data)
        setLoading(false)
      })
  }, [])

  useEffect(() => {
    let result = products
    if (search) {
      result = result.filter((p) =>
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.description.toLowerCase().includes(search.toLowerCase())
      )
    }
    if (category !== "all") {
      result = result.filter((p) => p.category === category)
    }
    setFiltered(result)
  }, [search, category, products])

  const categories = [
    { id: "all", label: "الكل", icon: Sparkles },
    { id: "templates", label: "قوالب", icon: Zap },
    { id: "courses", label: "دورات", icon: Shield },
    { id: "designs", label: "تصاميم", icon: Headphones },
    { id: "ebooks", label: "كتب", icon: Sparkles },
  ]

  return (
    <div className="min-h-screen bg-slate-50">
      <Header />

      {/* Hero Section - Dark gradient with logo */}
      <div className="relative bg-slate-900 text-white overflow-hidden pt-20">
        {/* Animated background */}
        <div className="absolute inset-0">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-violet-600/20 rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-indigo-600/20 rounded-full blur-3xl"></div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 relative">
          <div className="text-center max-w-3xl mx-auto">
            <div className="relative w-40 h-40 mx-auto mb-8">
              <Image src="/logo.png" alt="Imposta7il" fill className="object-contain drop-shadow-2xl" priority />
            </div>

            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm px-4 py-2 rounded-full mb-6 border border-white/20">
              <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
              <span className="text-sm font-medium">أفضل الخدمات الرقمية</span>
            </div>

            <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-tight">
              مرحباً بك في{" "}
              <span className="bg-gradient-to-r from-violet-400 to-indigo-400 bg-clip-text text-transparent">
                Imposta7il
              </span>
            </h1>
            <p className="text-xl text-slate-300 mb-10 leading-relaxed max-w-2xl mx-auto">
              وجهتك المثالية لشراء المنتجات الرقمية بجودة عالية. 
              شحن جواهر، ألعاب، متابعين، وخدمات رقمية متنوعة.
            </p>

            <div className="flex flex-col sm:flex-row justify-center gap-4">
              <a href="#products" className="btn-primary text-lg px-8 flex items-center justify-center gap-2">
                تصفح المنتجات
                <ArrowDown className="w-5 h-5" />
              </a>
              <SocialLinks />
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-8 mt-16 max-w-lg mx-auto">
              <div className="text-center">
                <p className="text-3xl font-bold text-violet-400">+1000</p>
                <p className="text-sm text-slate-400">عميل سعيد</p>
              </div>
              <div className="text-center">
                <p className="text-3xl font-bold text-violet-400">+500</p>
                <p className="text-sm text-slate-400">منتج رقمي</p>
              </div>
              <div className="text-center">
                <p className="text-3xl font-bold text-violet-400">24/7</p>
                <p className="text-sm text-slate-400">دعم فني</p>
              </div>
            </div>
          </div>
        </div>

        {/* Wave */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 120" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M0 120L60 110C120 100 240 80 360 70C480 60 600 60 720 65C840 70 960 80 1080 85C1200 90 1320 90 1380 90L1440 90V120H1380C1320 120 1200 120 1080 120C960 120 840 120 720 120C600 120 480 120 360 120C240 120 120 120 60 120H0Z" fill="#f8fafc"/>
          </svg>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {/* Features */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
          <div className="card text-center group">
            <div className="w-14 h-14 bg-violet-100 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
              <Zap className="w-7 h-7 text-violet-600" />
            </div>
            <h3 className="font-bold text-lg mb-2">تسليم فوري</h3>
            <p className="text-slate-500 text-sm">احصل على منتجاتك الرقمية مباشرة بعد الدفع</p>
          </div>
          <div className="card text-center group">
            <div className="w-14 h-14 bg-indigo-100 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
              <Shield className="w-7 h-7 text-indigo-600" />
            </div>
            <h3 className="font-bold text-lg mb-2">دفع آمن</h3>
            <p className="text-slate-500 text-sm">نظام دفع محمي مع محفظة إلكترونية آمنة</p>
          </div>
          <div className="card text-center group">
            <div className="w-14 h-14 bg-emerald-100 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
              <Headphones className="w-7 h-7 text-emerald-600" />
            </div>
            <h3 className="font-bold text-lg mb-2">دعم 24/7</h3>
            <p className="text-slate-500 text-sm">فريق دعم جاهز لمساعدتك في أي وقت</p>
          </div>
        </div>

        {/* Search & Filter */}
        <div id="products" className="mb-8">
          <h2 className="text-3xl font-bold text-center mb-2">منتجاتنا</h2>
          <p className="text-slate-500 text-center mb-8">اختر من مجموعة منتجاتنا الرقمية المتميزة</p>

          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute right-4 top-3.5 w-5 h-5 text-slate-400" />
              <input
                type="text"
                placeholder="ابحث عن منتج..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="input pr-12"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-2 mb-8">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setCategory(cat.id)}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-full transition-all duration-300 font-medium ${
                  category === cat.id 
                    ? "bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-lg shadow-violet-500/25" 
                    : "bg-white text-slate-600 hover:bg-slate-100 border border-slate-200"
                }`}
              >
                <cat.icon className="w-4 h-4" />
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Products Grid */}
        {loading ? (
          <div className="text-center py-12">
            <div className="w-12 h-12 border-4 border-violet-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
            <p className="text-slate-500 mt-4">جاري التحميل...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Search className="w-10 h-10 text-slate-400" />
            </div>
            <p className="text-slate-500 text-lg">لا توجد منتجات مطابقة</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filtered.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>

      <Footer />
    </div>
  )
}
