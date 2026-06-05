"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Header from "@/components/ui/Header"
import Footer from "@/components/ui/Footer"
import { Order } from "@/types"
import { Package, Clock, CheckCircle, XCircle, Loader, ShoppingBag } from "lucide-react"

const statusConfig = {
  pending: { label: "قيد الانتظار", color: "bg-amber-100 text-amber-800", icon: Clock },
  processing: { label: "قيد التفعيل", color: "bg-blue-100 text-blue-800", icon: Loader },
  completed: { label: "مفعل", color: "bg-emerald-100 text-emerald-800", icon: CheckCircle },
  cancelled: { label: "ملغي", color: "bg-red-100 text-red-800", icon: XCircle },
}

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    const token = localStorage.getItem("token")
    if (!token) { router.push("/login"); return }
    fetch("/api/orders", { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.json())
      .then((data) => { setOrders(data); setLoading(false) })
  }, [router])

  return (
    <div className="min-h-screen bg-slate-50">
      <Header />

      <div className="max-w-4xl mx-auto px-4 py-8 pt-24">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-12 h-12 bg-gradient-to-br from-violet-600 to-indigo-600 rounded-xl flex items-center justify-center">
            <Package className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">طلباتي</h1>
            <p className="text-slate-500 text-sm">سجل مشترياتك في Imposta7il</p>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="w-12 h-12 border-4 border-violet-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
            <p className="text-slate-500 mt-4">جاري التحميل...</p>
          </div>
        ) : orders.length === 0 ? (
          <div className="card text-center py-16">
            <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <ShoppingBag className="w-10 h-10 text-slate-400" />
            </div>
            <p className="text-slate-500 text-lg mb-6">لا توجد طلبات</p>
            <button onClick={() => router.push("/")} className="btn-primary">تصفح المنتجات</button>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => {
              const status = statusConfig[order.status as keyof typeof statusConfig]
              const Icon = status?.icon || Clock
              return (
                <div key={order.id} className="card">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <p className="text-sm text-slate-500">رقم الطلب</p>
                      <p className="font-bold text-lg">#{order.id.slice(0, 8)}</p>
                      <p className="text-sm text-slate-500">{new Date(order.createdAt).toLocaleDateString("ar-SA", { year: "numeric", month: "long", day: "numeric" })}</p>
                    </div>
                    <div className={`flex items-center gap-1 px-4 py-2 rounded-full text-sm font-medium ${status?.color}`}>
                      <Icon className="w-4 h-4" />{status?.label}
                    </div>
                  </div>
                  <div className="space-y-2 mb-4">
                    {order.items.map((item) => (
                      <div key={item.id} className="flex justify-between items-center py-2 border-b border-slate-100">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-gradient-to-br from-violet-100 to-indigo-100 rounded-lg flex items-center justify-center">
                            <Package className="w-5 h-5 text-violet-600" />
                          </div>
                          <div><span className="font-medium block">{item.product.name}</span><span className="text-sm text-slate-500">الكمية: {item.quantity}</span></div>
                        </div>
                        <span className="font-bold">${item.price.toFixed(2)}</span>
                      </div>
                    ))}
                  </div>
                  <div className="flex justify-between items-center pt-3 border-t border-slate-100">
                    <div><span className="text-sm text-slate-500">طريقة الدفع: </span><span className="font-medium">{order.paymentMethod}</span></div>
                    <span className="text-xl font-bold gradient-text">${order.total.toFixed(2)}</span>
                  </div>
                  {order.status === "completed" && (
                    <div className="mt-4 p-4 bg-emerald-50 rounded-xl border border-emerald-200">
                      <p className="text-emerald-700 text-sm flex items-center gap-2"><CheckCircle className="w-5 h-5" />تم تفعيل طلبك! يمكنك تحميل المنتجات من قسم "المنتجات المفعلة"</p>
                    </div>
                  )}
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
