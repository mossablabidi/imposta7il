"use client"

import { useState, useEffect, useRef } from "react"
import { useRouter } from "next/navigation"
import Header from "@/components/ui/Header"
import Footer from "@/components/ui/Footer"
import { WalletRequest, PaymentMethod } from "@/types"
import { Wallet, Clock, CheckCircle, XCircle, Plus, ArrowUpCircle, History, Upload, ImageIcon, X } from "lucide-react"

export default function WalletPage() {
  const [requests, setRequests] = useState<WalletRequest[]>([])
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([])
  const [showForm, setShowForm] = useState(false)
  const [amount, setAmount] = useState("")
  const [selectedMethod, setSelectedMethod] = useState("")
  const [proofImage, setProofImage] = useState("")
  const [proofFile, setProofFile] = useState<File | null>(null)
  const [notes, setNotes] = useState("")
  const [loading, setLoading] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [user, setUser] = useState<any>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const router = useRouter()

  useEffect(() => {
    const stored = localStorage.getItem("user")
    if (!stored) { router.push("/login"); return }
    setUser(JSON.parse(stored))
    loadData()
  }, [router])

  const loadData = () => {
    const token = localStorage.getItem("token")
    if (!token) return
    fetch("/api/wallet-requests", { headers: { Authorization: `Bearer ${token}` } }).then((r) => r.json()).then(setRequests)
    fetch("/api/payments").then((r) => r.json()).then(setPaymentMethods)
  }

  const handleProofImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setProofFile(file)
      const reader = new FileReader()
      reader.onloadend = () => { setProofImage(reader.result as string) }
      reader.readAsDataURL(file)
    }
  }

  const uploadProof = async (): Promise<string> => {
    if (!proofFile) return ""

    setUploading(true)
    const token = localStorage.getItem("token")
    const formData = new FormData()
    formData.append("file", proofFile)
    formData.append("folder", "proofs")

    try {
      const res = await fetch("/api/upload", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      })
      const data = await res.json()
      setUploading(false)
      return data.url || ""
    } catch {
      setUploading(false)
      return ""
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!proofFile) {
      alert("يجب رفع صورة إثبات الدفع!")
      return
    }

    setLoading(true)

    const token = localStorage.getItem("token")
    try {
      const proofUrl = await uploadProof()

      if (!proofUrl) {
        alert("حدث خطأ في رفع الصورة")
        setLoading(false)
        return
      }

      const res = await fetch("/api/wallet-requests", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          amount: parseFloat(amount),
          paymentMethod: selectedMethod,
          proofImage: proofUrl,
          notes: notes || null,
        }),
      })

      if (res.ok) {
        alert("تم إرسال طلب الشحن! سيتم مراجعته من قبل الإدارة.")
        setShowForm(false)
        setAmount("")
        setSelectedMethod("")
        setProofImage("")
        setProofFile(null)
        setNotes("")
        loadData()
      } else {
        alert("حدث خطأ")
      }
    } catch {
      alert("حدث خطأ في الاتصال")
    } finally {
      setLoading(false)
    }
  }

  const statusConfig = {
    pending: { label: "قيد المراجعة", color: "bg-amber-100 text-amber-800", icon: Clock },
    approved: { label: "تم القبول", color: "bg-emerald-100 text-emerald-800", icon: CheckCircle },
    rejected: { label: "مرفوض", color: "bg-red-100 text-red-800", icon: XCircle },
  }

  if (!user) return null

  return (
    <div className="min-h-screen bg-slate-50">
      <Header />

      <div className="max-w-4xl mx-auto px-4 py-8 pt-24">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-blue-600 rounded-xl flex items-center justify-center">
            <Wallet className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">محفظتي الإلكترونية</h1>
            <p className="text-slate-500 text-sm">إدارة رصيدك في Imposta7il</p>
          </div>
        </div>

        <div className="card bg-gradient-to-br from-violet-600 via-indigo-600 to-blue-700 text-white mb-8 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2"></div>
          <div className="absolute bottom-0 left-0 w-32 h-32 bg-white/10 rounded-full translate-y-1/2 -translate-x-1/2"></div>
          <div className="relative flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-4 bg-white/20 rounded-2xl backdrop-blur-sm">
                <Wallet className="w-8 h-8" />
              </div>
              <div>
                <p className="text-indigo-200 text-sm">الرصيد الحالي</p>
                <p className="text-4xl font-bold">${user.wallet.toFixed(2)}</p>
              </div>
            </div>
            <button onClick={() => setShowForm(!showForm)} className="bg-white text-indigo-700 px-6 py-3 rounded-xl font-bold hover:bg-indigo-50 transition flex items-center gap-2 shadow-lg">
              <Plus className="w-5 h-5" />شحن الرصيد
            </button>
          </div>
        </div>

        {showForm && (
          <div className="card mb-8 border-2 border-violet-100">
            <h2 className="text-lg font-bold mb-6 flex items-center gap-2">
              <ArrowUpCircle className="w-5 h-5 text-violet-600" />
              طلب شحن رصيد جديد
            </h2>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">المبلغ ($) *</label>
                  <input type="number" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} className="input" required placeholder="مثال: 50" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">طريقة الدفع *</label>
                  <select value={selectedMethod} onChange={(e) => setSelectedMethod(e.target.value)} className="input" required>
                    <option value="">اختر طريقة الدفع</option>
                    {paymentMethods.map((m) => (<option key={m.id} value={m.name}>{m.name}</option>))}
                  </select>
                </div>
              </div>

              {selectedMethod && (
                <div className="bg-amber-50 p-4 rounded-xl border border-amber-200">
                  <p className="font-bold text-sm mb-2 text-amber-800">تعليمات الدفع:</p>
                  <p className="text-sm text-amber-700">{paymentMethods.find((m) => m.name === selectedMethod)?.details}</p>
                </div>
              )}

              {/* Proof Image Upload - REQUIRED */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  صورة إثبات الدفع * <span className="text-red-500">(إجباري)</span>
                </label>
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition ${
                    proofImage ? "border-emerald-500 bg-emerald-50" : "border-slate-300 hover:border-violet-500 hover:bg-violet-50"
                  }`}
                >
                  {proofImage ? (
                    <div className="relative">
                      <img src={proofImage} alt="Proof" className="max-h-48 mx-auto rounded-lg" />
                      <button 
                        type="button"
                        onClick={(e) => { e.stopPropagation(); setProofImage(""); setProofFile(null); }}
                        className="absolute top-2 right-2 bg-red-500 text-white p-1 rounded-full"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <div>
                      <Upload className="w-10 h-10 text-slate-400 mx-auto mb-2" />
                      <p className="text-slate-600 font-medium">اضغط لرفع صورة إثبات الدفع</p>
                      <p className="text-slate-400 text-sm">لقطة شاشة من التطبيق البنكي أو إثبات التحويل</p>
                    </div>
                  )}
                </div>
                <input ref={fileInputRef} type="file" accept="image/*" onChange={handleProofImageChange} className="hidden" />
                {!proofImage && <p className="text-red-500 text-sm mt-1">* يجب رفع صورة إثبات الدفع</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">ملاحظات (اختياري)</label>
                <textarea value={notes} onChange={(e) => setNotes(e.target.value)} className="input h-24" placeholder="رقم العملية، اسم المرسل، إلخ..." />
              </div>

              <div className="flex gap-4">
                <button type="submit" disabled={loading || uploading || !proofFile} className="btn-primary flex-1">
                  {uploading ? "جاري رفع الصورة..." : loading ? "جاري..." : "إرسال الطلب"}
                </button>
                <button type="button" onClick={() => setShowForm(false)} className="btn-secondary">إلغاء</button>
              </div>
            </form>
          </div>
        )}

        <div className="flex items-center gap-3 mb-4">
          <History className="w-5 h-5 text-slate-600" />
          <h2 className="text-lg font-bold">سجل طلبات الشحن</h2>
        </div>

        {requests.length === 0 ? (
          <div className="card text-center py-12">
            <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <History className="w-8 h-8 text-slate-400" />
            </div>
            <p className="text-slate-500">لا توجد طلبات شحن</p>
          </div>
        ) : (
          <div className="space-y-4">
            {requests.map((req) => {
              const status = statusConfig[req.status as keyof typeof statusConfig]
              const Icon = status?.icon || Clock
              return (
                <div key={req.id} className="card">
                  <div className="flex flex-wrap justify-between items-start gap-4 mb-4">
                    <div>
                      <p className="font-bold text-lg">طلب شحن #{req.id.slice(0, 8)}</p>
                      <p className="text-sm text-slate-500">{new Date(req.createdAt).toLocaleDateString("ar-SA", { year: "numeric", month: "long", day: "numeric" })}</p>
                    </div>
                    <div className={`flex items-center gap-1 px-4 py-2 rounded-full text-sm font-medium ${status?.color}`}>
                      <Icon className="w-4 h-4" />{status?.label}
                    </div>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-4">
                    <div className="bg-slate-50 p-3 rounded-xl">
                      <p className="text-sm text-slate-500">المبلغ</p>
                      <p className="font-bold text-xl text-emerald-600">${req.amount.toFixed(2)}</p>
                    </div>
                    <div className="bg-slate-50 p-3 rounded-xl">
                      <p className="text-sm text-slate-500">طريقة الدفع</p>
                      <p className="font-medium">{req.paymentMethod}</p>
                    </div>
                  </div>
                  {req.proofImage && (
                    <div className="mb-3">
                      <p className="text-sm text-slate-500 mb-1">إثبات الدفع:</p>
                      <a href={req.proofImage} target="_blank" className="text-violet-600 text-sm hover:underline font-medium">عرض الصورة</a>
                    </div>
                  )}
                  {req.notes && (<div className="bg-slate-50 p-3 rounded-xl mb-3"><p className="text-sm text-slate-600">ملاحظات العميل: {req.notes}</p></div>)}
                  {req.adminNotes && (<div className="bg-blue-50 p-3 rounded-xl mb-3 border border-blue-200"><p className="text-sm text-blue-700">رد الإدارة: {req.adminNotes}</p></div>)}
                </div>
              )
            })}
          </div>
        )}
      </div>

      <Footer />
    </div>
  )
}
