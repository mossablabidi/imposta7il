"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Header from "@/components/ui/Header"
import Footer from "@/components/ui/Footer"
import { ReferralStats } from "@/types"
import { Gift, Copy, CheckCircle, Users, DollarSign, TrendingUp, Share2 } from "lucide-react"

export default function ReferralPage() {
  const [stats, setStats] = useState<ReferralStats | null>(null)
  const [user, setUser] = useState<any>(null)
  const [copied, setCopied] = useState(false)
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    const stored = localStorage.getItem("user")
    if (!stored) { router.push("/login"); return }
    const u = JSON.parse(stored)
    setUser(u)
    loadData()
  }, [router])

  const loadData = () => {
    const token = localStorage.getItem("token")
    if (!token) return
    fetch("/api/referrals", { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.json())
      .then((data) => { setStats(data); setLoading(false) })
  }

  const copyCode = () => {
    if (user?.referralCode) {
      navigator.clipboard.writeText(user.referralCode)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const shareLink = `${typeof window !== 'undefined' ? window.location.origin : ''}/register?ref=${user?.referralCode || ''}`

  const copyLink = () => {
    navigator.clipboard.writeText(shareLink)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  if (!user) return null

  return (
    <div className="min-h-screen bg-slate-50">
      <Header />

      <div className="max-w-4xl mx-auto px-4 py-8 pt-24">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-12 h-12 bg-gradient-to-br from-violet-600 to-pink-600 rounded-xl flex items-center justify-center">
            <Gift className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">نظام الإحالات</h1>
            <p className="text-slate-500 text-sm">ادعُ أصدقاءك واكسب 10% من شحنهم</p>
          </div>
        </div>

        {/* Referral Code Card */}
        <div className="card bg-gradient-to-br from-violet-600 via-indigo-600 to-blue-700 text-white mb-8 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2"></div>
          <div className="absolute bottom-0 left-0 w-32 h-32 bg-white/10 rounded-full translate-y-1/2 -translate-x-1/2"></div>
          <div className="relative">
            <div className="text-center mb-6">
              <p className="text-indigo-200 text-sm mb-2">كود الإحالة الخاص بك</p>
              <div className="flex items-center justify-center gap-3">
                <div className="bg-white/20 backdrop-blur-sm px-6 py-3 rounded-xl text-2xl font-bold tracking-wider">
                  {user.referralCode}
                </div>
                <button onClick={copyCode} className="p-3 bg-white/20 backdrop-blur-sm rounded-xl hover:bg-white/30 transition">
                  {copied ? <CheckCircle className="w-6 h-6 text-emerald-300" /> : <Copy className="w-6 h-6" />}
                </button>
              </div>
            </div>

            <div className="bg-white/10 backdrop-blur-sm p-4 rounded-xl mb-4">
              <p className="text-sm text-indigo-200 mb-2">رابط الإحالة:</p>
              <div className="flex items-center gap-2">
                <input type="text" value={shareLink} readOnly className="flex-1 bg-white/20 rounded-lg px-3 py-2 text-sm" />
                <button onClick={copyLink} className="p-2 bg-white/20 rounded-lg hover:bg-white/30 transition">
                  <Share2 className="w-5 h-5" />
                </button>
              </div>
            </div>

            <p className="text-center text-indigo-200 text-sm">
              شارك هذا الكود مع أصدقائك. عندما يشحنون، تحصل على <span className="text-white font-bold">10%</span> من المبلغ!
            </p>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="card text-center">
            <div className="w-14 h-14 bg-violet-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Users className="w-7 h-7 text-violet-600" />
            </div>
            <p className="text-3xl font-bold gradient-text">{stats?.totalReferrals || 0}</p>
            <p className="text-slate-500 text-sm">عدد الإحالات</p>
          </div>
          <div className="card text-center">
            <div className="w-14 h-14 bg-emerald-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <DollarSign className="w-7 h-7 text-emerald-600" />
            </div>
            <p className="text-3xl font-bold text-emerald-600">${stats?.totalEarnings.toFixed(2) || "0.00"}</p>
            <p className="text-slate-500 text-sm">إجمالي الأرباح</p>
          </div>
          <div className="card text-center">
            <div className="w-14 h-14 bg-amber-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <TrendingUp className="w-7 h-7 text-amber-600" />
            </div>
            <p className="text-3xl font-bold text-amber-600">10%</p>
            <p className="text-slate-500 text-sm">نسبة العمولة</p>
          </div>
        </div>

        {/* Referrals List */}
        <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
          <Users className="w-5 h-5 text-slate-600" />
          قائمة الإحالات
        </h2>

        {loading ? (
          <div className="text-center py-12">
            <div className="w-12 h-12 border-4 border-violet-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
            <p className="text-slate-500 mt-4">جاري التحميل...</p>
          </div>
        ) : stats?.referrals.length === 0 ? (
          <div className="card text-center py-12">
            <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Gift className="w-8 h-8 text-slate-400" />
            </div>
            <p className="text-slate-500">لا توجد إحالات بعد</p>
            <p className="text-sm text-slate-400 mt-2">شارك كودك مع أصدقائك للبدء!</p>
          </div>
        ) : (
          <div className="space-y-4">
            {stats?.referrals.map((ref) => (
              <div key={ref.id} className="card">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <p className="font-bold">{ref.referredName || ref.referredEmail}</p>
                    <p className="text-sm text-slate-500">{new Date(ref.createdAt).toLocaleDateString("ar-SA")}</p>
                  </div>
                  <div className="bg-emerald-50 px-3 py-1 rounded-full">
                    <span className="text-emerald-600 text-sm font-medium">
                      ${ref.earnings.reduce((sum, e) => sum + e.amount, 0).toFixed(2)} أرباح
                    </span>
                  </div>
                </div>
                {ref.earnings.length > 0 && (
                  <div className="space-y-2">
                    {ref.earnings.map((earning) => (
                      <div key={earning.id} className="flex justify-between items-center py-2 border-t border-slate-100">
                        <div>
                          <p className="text-sm text-slate-600">{earning.description}</p>
                          <p className="text-xs text-slate-400">{new Date(earning.createdAt).toLocaleDateString("ar-SA")}</p>
                        </div>
                        <span className="font-bold text-emerald-600">+${earning.amount.toFixed(2)}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      <Footer />
    </div>
  )
}
