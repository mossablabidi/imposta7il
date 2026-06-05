"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import Header from "@/components/ui/Header"
import Footer from "@/components/ui/Footer"
import { Eye, EyeOff, UserPlus, Mail, Lock, User, Gift } from "lucide-react"

export default function RegisterPage() {
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [referralCode, setReferralCode] = useState("")
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          action: "register", 
          email, 
          password, 
          name, 
          role: "user", // كل شخص يسجل هو عميل فقط
          referralCode: referralCode || undefined 
        }),
      })

      const data = await res.json()
      if (res.ok) {
        localStorage.setItem("token", data.token)
        localStorage.setItem("user", JSON.stringify(data.user))
        router.push("/")
      } else {
        alert(data.error || "خطأ في التسجيل")
      }
    } catch {
      alert("حدث خطأ")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Header />

      <div className="max-w-md mx-auto mt-24 px-4 pb-16">
        <div className="card">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-gradient-to-br from-emerald-500 to-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-emerald-500/25">
              <UserPlus className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-slate-900">إنشاء حساب جديد</h1>
            <p className="text-slate-500 mt-2">انضم إلى Imposta7il اليوم</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">الاسم الكامل</label>
              <div className="relative">
                <User className="absolute right-4 top-3.5 w-5 h-5 text-slate-400" />
                <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="input pr-12" placeholder="محمد أحمد" required />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">البريد الإلكتروني</label>
              <div className="relative">
                <Mail className="absolute right-4 top-3.5 w-5 h-5 text-slate-400" />
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="input pr-12" placeholder="your@email.com" required />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">كلمة المرور</label>
              <div className="relative">
                <Lock className="absolute right-4 top-3.5 w-5 h-5 text-slate-400" />
                <input type={showPass ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} className="input pr-12 pl-12" placeholder="••••••••" required />
                <button type="button" onClick={() => setShowPass(!showPass)} className="absolute left-4 top-3.5 text-slate-400 hover:text-slate-600">
                  {showPass ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">كود الإحالة (اختياري)</label>
              <div className="relative">
                <Gift className="absolute right-4 top-3.5 w-5 h-5 text-slate-400" />
                <input type="text" value={referralCode} onChange={(e) => setReferralCode(e.target.value.toUpperCase())} className="input pr-12" placeholder="XXXXXX" />
              </div>
              <p className="text-xs text-slate-500 mt-1">أدخل كود صديقك للحصول على مكافأة</p>
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full text-lg">
              {loading ? <span className="flex items-center justify-center gap-2"><div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />جاري...</span> : "إنشاء الحساب"}
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-slate-500 text-sm">لديك حساب بالفعل؟ <Link href="/login" className="text-violet-600 font-bold hover:underline">سجل الدخول</Link></p>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  )
}
