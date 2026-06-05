"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import Header from "@/components/ui/Header"
import Footer from "@/components/ui/Footer"
import { Product, Order, PaymentMethod, WalletRequest } from "@/types"
import {
  Package, ShoppingBag, Users, DollarSign, Plus, Edit, Trash2,
  CheckCircle, Clock, XCircle, Loader, CreditCard, Wallet,
  UserCog, Shield, BarChart3, TrendingUp, ArrowUpRight, Gift,
  Settings, Percent, ToggleLeft, ToggleRight
} from "lucide-react"

interface UserData {
  id: string
  email: string
  name: string | null
  role: string
  wallet: number
  referralCode: string
  referredBy: string | null
  createdAt: string
}

interface ReferralData {
  id: string
  referrerId: string
  referredEmail: string
  referredName: string | null
  createdAt: string
  earnings: { id: string; amount: number; percentage: number; description: string; createdAt: string }[]
}

export default function AdminPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [orders, setOrders] = useState<Order[]>([])
  const [payments, setPayments] = useState<PaymentMethod[]>([])
  const [walletRequests, setWalletRequests] = useState<WalletRequest[]>([])
  const [users, setUsers] = useState<UserData[]>([])
  const [referrals, setReferrals] = useState<ReferralData[]>([])
  const [activeTab, setActiveTab] = useState("dashboard")
  const [referralSettings, setReferralSettings] = useState({ enabled: true, percentage: 10 })
  const [user, setUser] = useState<any>(null)
  const router = useRouter()

  useEffect(() => {
    const stored = localStorage.getItem("user")
    if (!stored) { router.push("/login"); return }
    const u = JSON.parse(stored)
    if (u.role !== "admin") { router.push("/"); return }
    setUser(u)
    loadData()
  }, [router])

  const loadData = () => {
    const token = localStorage.getItem("token")
    if (!token) return
    fetch("/api/products", { headers: { Authorization: `Bearer ${token}` } }).then((r) => r.json()).then(setProducts)
    fetch("/api/orders", { headers: { Authorization: `Bearer ${token}` } }).then((r) => r.json()).then(setOrders)
    fetch("/api/payments", { headers: { Authorization: `Bearer ${token}` } }).then((r) => r.json()).then(setPayments)
    fetch("/api/wallet-requests", { headers: { Authorization: `Bearer ${token}` } }).then((r) => r.json()).then(setWalletRequests)
    fetch("/api/users", { headers: { Authorization: `Bearer ${token}` } }).then((r) => r.json()).then(setUsers)
    fetch("/api/referrals/all", { headers: { Authorization: `Bearer ${token}` } }).then((r) => r.json()).then((data) => setReferrals(data.referrals || [])).catch(() => setReferrals([]))
  }

  const deleteProduct = async (id: string) => {
    if (!confirm("هل أنت متأكد من الحذف؟")) return
    const token = localStorage.getItem("token")
    await fetch(`/api/products/${id}`, { method: "DELETE", headers: { Authorization: `Bearer ${token}` } })
    loadData()
  }

  const updateOrderStatus = async (orderId: string, status: string) => {
    const token = localStorage.getItem("token")
    await fetch(`/api/orders/${orderId}`, { method: "PUT", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` }, body: JSON.stringify({ status }) })
    loadData()
  }

  const updateWalletRequest = async (reqId: string, status: string, adminNotes: string) => {
    const token = localStorage.getItem("token")
    const res = await fetch(`/api/wallet-requests/${reqId}`, { method: "PUT", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` }, body: JSON.stringify({ status, adminNotes }) })
    if (res.ok) { alert(status === "approved" ? "تم قبول الطلب وإضافة الرصيد!" : "تم رفض الطلب"); loadData() } else { alert("حدث خطأ") }
  }

  const toggleUserRole = async (userId: string, currentRole: string) => {
    const newRole = currentRole === "admin" ? "user" : "admin"
    if (!confirm(`هل تريد تغيير دور هذا المستخدم إلى "${newRole === "admin" ? "مشرف" : "عميل"}"؟`)) return
    const token = localStorage.getItem("token")
    const res = await fetch("/api/users", { method: "PUT", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` }, body: JSON.stringify({ userId, role: newRole }) })
    if (res.ok) { alert("تم تحديث الدور!"); loadData() } else { alert("حدث خطأ") }
  }

  const addPaymentMethod = async () => {
    const name = prompt("اسم طريقة الدفع:")
    const details = prompt("تفاصيل طريقة الدفع:")
    if (!name || !details) return
    const token = localStorage.getItem("token")
    await fetch("/api/payments", { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` }, body: JSON.stringify({ name, details }) })
    loadData()
  }

  const editPaymentMethod = async (id: string, currentName: string, currentDetails: string) => {
    const name = prompt("اسم طريقة الدفع الجديد:", currentName)
    const details = prompt("تفاصيل طريقة الدفع الجديدة:", currentDetails)
    if (!name || !details) return
    const token = localStorage.getItem("token")
    const res = await fetch(`/api/payments/${id}`, { method: "PUT", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` }, body: JSON.stringify({ name, details }) })
    if (res.ok) { alert("تم التحديث!"); loadData() } else { alert("حدث خطأ") }
  }

  const deletePaymentMethod = async (id: string) => {
    if (!confirm("هل أنت متأكد من حذف هذه الطريقة؟")) return
    const token = localStorage.getItem("token")
    const res = await fetch(`/api/payments/${id}`, { method: "DELETE", headers: { Authorization: `Bearer ${token}` } })
    if (res.ok) { alert("تم الحذف!"); loadData() } else { alert("حدث خطأ") }
  }

  const togglePaymentMethod = async (id: string, currentActive: boolean) => {
    const token = localStorage.getItem("token")
    const res = await fetch(`/api/payments/${id}`, { method: "PUT", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` }, body: JSON.stringify({ active: !currentActive }) })
    if (res.ok) { loadData() } else { alert("حدث خطأ") }
  }

  const addWalletBalance = async () => {
    const email = prompt("بريد المستخدم:")
    const amount = parseFloat(prompt("المبلغ:") || "0")
    if (!email || !amount) return
    const token = localStorage.getItem("token")
    const res = await fetch("/api/wallet", { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` }, body: JSON.stringify({ userId: email, amount }) })
    if (res.ok) { alert("تم إضافة الرصيد!"); loadData() } else { alert("حدث خطأ") }
  }

  const toggleReferralSystem = () => {
    setReferralSettings(prev => ({ ...prev, enabled: !prev.enabled }))
    alert(`نظام الإحالات ${!referralSettings.enabled ? "مفعل" : "معطل"} الآن!`)
  }

  const updateReferralPercentage = () => {
    const newPercentage = parseInt(prompt("أدخل نسبة العمولة الجديدة (%):", "10") || "10")
    if (newPercentage > 0 && newPercentage <= 50) {
      setReferralSettings(prev => ({ ...prev, percentage: newPercentage }))
      alert(`تم تحديث نسبة العمولة إلى ${newPercentage}%!`)
    } else {
      alert("النسبة يجب أن تكون بين 1 و 50")
    }
  }

  const statusConfig = {
    pending: { label: "قيد الانتظار", color: "bg-amber-100 text-amber-800", icon: Clock },
    processing: { label: "قيد التفعيل", color: "bg-blue-100 text-blue-800", icon: Loader },
    completed: { label: "مفعل", color: "bg-emerald-100 text-emerald-800", icon: CheckCircle },
    cancelled: { label: "ملغي", color: "bg-red-100 text-red-800", icon: XCircle },
  }

  const walletStatusConfig = {
    pending: { label: "قيد المراجعة", color: "bg-amber-100 text-amber-800", icon: Clock },
    approved: { label: "تم القبول", color: "bg-emerald-100 text-emerald-800", icon: CheckCircle },
    rejected: { label: "مرفوض", color: "bg-red-100 text-red-800", icon: XCircle },
  }

  const totalRevenue = orders.filter((o) => o.status === "completed").reduce((sum, o) => sum + o.total, 0)
  const pendingOrders = orders.filter((o) => o.status === "pending").length
  const pendingWalletRequests = walletRequests.filter((r) => r.status === "pending").length
  const totalUsers = users.length
  const adminUsers = users.filter((u) => u.role === "admin").length
  const totalReferrals = referrals.length
  const totalReferralEarnings = referrals.reduce((sum, ref) => sum + ref.earnings.reduce((eSum, e) => eSum + e.amount, 0), 0)

  if (!user) return null

  return (
    <div className="min-h-screen bg-slate-50">
      <Header />

      <div className="max-w-7xl mx-auto px-4 py-8 pt-24">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-12 h-12 bg-gradient-to-br from-violet-600 to-indigo-600 rounded-xl flex items-center justify-center">
            <BarChart3 className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">لوحة التحكم</h1>
            <p className="text-slate-500 text-sm">Imposta7il Admin Dashboard - أنت المشرف الأعلى</p>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="card flex items-center gap-4">
            <div className="p-3 bg-violet-100 rounded-xl"><Package className="w-6 h-6 text-violet-600" /></div>
            <div><p className="text-sm text-slate-500">المنتجات</p><p className="text-2xl font-bold">{products.length}</p></div>
          </div>
          <div className="card flex items-center gap-4">
            <div className="p-3 bg-emerald-100 rounded-xl"><ShoppingBag className="w-6 h-6 text-emerald-600" /></div>
            <div><p className="text-sm text-slate-500">الطلبات</p><p className="text-2xl font-bold">{orders.length}</p></div>
          </div>
          <div className="card flex items-center gap-4">
            <div className="p-3 bg-amber-100 rounded-xl"><DollarSign className="w-6 h-6 text-amber-600" /></div>
            <div><p className="text-sm text-slate-500">الإيرادات</p><p className="text-2xl font-bold">${totalRevenue.toFixed(2)}</p></div>
          </div>
          <div className="card flex items-center gap-4">
            <div className="p-3 bg-pink-100 rounded-xl"><Gift className="w-6 h-6 text-pink-600" /></div>
            <div><p className="text-sm text-slate-500">الإحالات</p><p className="text-2xl font-bold">{totalReferrals}</p></div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
          {[
            { id: "dashboard", label: "الرئيسية", icon: BarChart3 },
            { id: "products", label: "المنتجات", icon: Package },
            { id: "orders", label: "الطلبات", icon: ShoppingBag },
            { id: "wallet-requests", label: "طلبات الشحن", icon: Wallet },
            { id: "referrals", label: "الإحالات", icon: Gift },
            { id: "users", label: "المستخدمين", icon: UserCog },
            { id: "payments", label: "طرق الدفع", icon: CreditCard },
            { id: "wallet", label: "المحفظة", icon: DollarSign },
            { id: "settings", label: "إعدادات", icon: Settings },
          ].map((tab) => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition whitespace-nowrap font-medium ${activeTab === tab.id ? "bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-lg shadow-violet-500/25" : "bg-white text-slate-700 hover:bg-slate-100 border border-slate-200"}`}>
              <tab.icon className="w-4 h-4" />{tab.label}
              {tab.id === "wallet-requests" && pendingWalletRequests > 0 && <span className="bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">{pendingWalletRequests}</span>}
              {tab.id === "orders" && pendingOrders > 0 && <span className="bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">{pendingOrders}</span>}
            </button>
          ))}
        </div>

        {/* Dashboard Tab */}
        {activeTab === "dashboard" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="card">
              <h3 className="font-bold text-lg mb-4 flex items-center gap-2"><TrendingUp className="w-5 h-5 text-emerald-600" />آخر الطلبات</h3>
              <div className="space-y-3">
                {orders.slice(0, 5).map((order) => (
                  <div key={order.id} className="flex justify-between items-center p-3 bg-slate-50 rounded-xl">
                    <div><p className="font-medium">#{order.id.slice(0, 8)}</p><p className="text-sm text-slate-500">{order.user?.email}</p></div>
                    <span className="font-bold text-violet-600">${order.total.toFixed(2)}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="card">
              <h3 className="font-bold text-lg mb-4 flex items-center gap-2"><ArrowUpRight className="w-5 h-5 text-violet-600" />إحصائيات سريعة</h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center p-4 bg-violet-50 rounded-xl"><span className="text-violet-700">المشرفين</span><span className="font-bold text-xl text-violet-700">{adminUsers}</span></div>
                <div className="flex justify-between items-center p-4 bg-emerald-50 rounded-xl"><span className="text-emerald-700">العملاء</span><span className="font-bold text-xl text-emerald-700">{totalUsers - adminUsers}</span></div>
                <div className="flex justify-between items-center p-4 bg-pink-50 rounded-xl"><span className="text-pink-700">إجمالي إحالات</span><span className="font-bold text-xl text-pink-700">{totalReferrals}</span></div>
                <div className="flex justify-between items-center p-4 bg-amber-50 rounded-xl"><span className="text-amber-700">أرباح الإحالات</span><span className="font-bold text-xl text-amber-700">${totalReferralEarnings.toFixed(2)}</span></div>
              </div>
            </div>
          </div>
        )}

        {/* Products Tab */}
        {activeTab === "products" && (
          <div>
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-bold">إدارة المنتجات</h2>
              <Link href="/admin/products/new" className="btn-primary flex items-center gap-2"><Plus className="w-4 h-4" />منتج جديد</Link>
            </div>
            <div className="bg-white rounded-2xl shadow-lg overflow-hidden border border-slate-100">
              <table className="w-full">
                <thead className="bg-slate-50"><tr><th className="px-4 py-3 text-right">المنتج</th><th className="px-4 py-3 text-right">السعر</th><th className="px-4 py-3 text-right">القسم</th><th className="px-4 py-3 text-right">الحالة</th><th className="px-4 py-3 text-right">إجراءات</th></tr></thead>
                <tbody>
                  {products.map((product) => (
                    <tr key={product.id} className="border-t">
                      <td className="px-4 py-3"><div className="font-medium">{product.name}</div><div className="text-sm text-slate-500 truncate max-w-xs">{product.description}</div></td>
                      <td className="px-4 py-3">${product.price.toFixed(2)}</td>
                      <td className="px-4 py-3"><span className="px-2 py-1 bg-violet-50 text-violet-600 rounded-lg text-xs">{product.category}</span></td>
                      <td className="px-4 py-3"><span className={`px-2 py-1 rounded-full text-xs ${product.active ? "bg-emerald-100 text-emerald-800" : "bg-slate-100 text-slate-800"}`}>{product.active ? "نشط" : "معطل"}</span></td>
                      <td className="px-4 py-3">
                        <div className="flex gap-2">
                          <Link href={`/admin/products/${product.id}`} className="p-2 text-violet-600 hover:bg-violet-50 rounded-lg transition"><Edit className="w-4 h-4" /></Link>
                          <button onClick={() => deleteProduct(product.id)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition"><Trash2 className="w-4 h-4" /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Orders Tab */}
        {activeTab === "orders" && (
          <div>
            <h2 className="text-lg font-bold mb-4">إدارة الطلبات</h2>
            <div className="space-y-4">
              {orders.map((order) => {
                const status = statusConfig[order.status as keyof typeof statusConfig]
                const Icon = status?.icon || Clock
                return (
                  <div key={order.id} className="card">
                    <div className="flex flex-wrap justify-between items-start gap-4 mb-4">
                      <div><p className="font-bold">طلب #{order.id.slice(0, 8)}</p><p className="text-sm text-slate-500">{order.user?.name || order.user?.email} - {new Date(order.createdAt).toLocaleDateString("ar-SA")}</p></div>
                      <div className={`flex items-center gap-1 px-3 py-1 rounded-full text-sm ${status?.color}`}><Icon className="w-4 h-4" />{status?.label}</div>
                    </div>
                    <div className="space-y-1 mb-4">
                      {order.items.map((item) => (<div key={item.id} className="flex justify-between text-sm"><span>{item.product.name} x{item.quantity}</span><span>${item.price.toFixed(2)}</span></div>))}
                    </div>
                    <div className="flex flex-wrap justify-between items-center gap-4">
                      <div><span className="text-slate-600">الدفع: {order.paymentMethod}</span><span className="mx-2">|</span><span className="font-bold">المجموع: ${order.total.toFixed(2)}</span></div>
                      <div className="flex gap-2">
                        {order.status === "pending" && (<><button onClick={() => updateOrderStatus(order.id, "processing")} className="px-3 py-1 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700">قيد التفعيل</button><button onClick={() => updateOrderStatus(order.id, "cancelled")} className="px-3 py-1 bg-red-600 text-white rounded-lg text-sm hover:bg-red-700">إلغاء</button></>)}
                        {order.status === "processing" && (<button onClick={() => updateOrderStatus(order.id, "completed")} className="px-3 py-1 bg-emerald-600 text-white rounded-lg text-sm hover:bg-emerald-700">تفعيل</button>)}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {/* Wallet Requests Tab */}
        {activeTab === "wallet-requests" && (
          <div>
            <h2 className="text-lg font-bold mb-4">طلبات شحن المحفظة</h2>
            <div className="space-y-4">
              {walletRequests.map((req) => {
                const status = walletStatusConfig[req.status as keyof typeof walletStatusConfig]
                const Icon = status?.icon || Clock
                return (
                  <div key={req.id} className="card">
                    <div className="flex flex-wrap justify-between items-start gap-4 mb-4">
                      <div><p className="font-bold">طلب شحن #{req.id.slice(0, 8)}</p><p className="text-sm text-slate-500">{req.user?.name || req.user?.email} - {new Date(req.createdAt).toLocaleDateString("ar-SA")}</p></div>
                      <div className={`flex items-center gap-1 px-3 py-1 rounded-full text-sm ${status?.color}`}><Icon className="w-4 h-4" />{status?.label}</div>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                      <div><p className="text-sm text-slate-500">المبلغ المطلوب</p><p className="font-bold text-lg text-emerald-600">${req.amount.toFixed(2)}</p></div>
                      <div><p className="text-sm text-slate-500">طريقة الدفع</p><p className="font-medium">{req.paymentMethod}</p></div>
                      <div><p className="text-sm text-slate-500">رصيد المستخدم الحالي</p><p className="font-medium">${req.user?.wallet?.toFixed(2) || "0"}</p></div>
                    </div>
                    {req.proofImage && (
                      <div className="mb-3">
                        <p className="text-sm text-slate-500 mb-1">إثبات الدفع:</p>
                        <img src={req.proofImage} alt="Proof" className="max-h-48 rounded-lg border" />
                      </div>
                    )}
                    {req.notes && (<div className="bg-slate-50 p-3 rounded-lg mb-3"><p className="text-sm text-slate-600">ملاحظات العميل: {req.notes}</p></div>)}
                    {req.status === "pending" && (
                      <div className="flex flex-col gap-3">
                        <div><label className="block text-sm font-medium mb-1">ملاحظاتك (اختياري)</label><input type="text" id={`notes-${req.id}`} className="input" placeholder="رقم العملية، ملاحظات..." /></div>
                        <div className="flex gap-2">
                          <button onClick={() => { const notes = (document.getElementById(`notes-${req.id}`) as HTMLInputElement)?.value || ""; updateWalletRequest(req.id, "approved", notes) }} className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 flex items-center gap-2"><CheckCircle className="w-4 h-4" />قبول وإضافة الرصيد</button>
                          <button onClick={() => { const notes = (document.getElementById(`notes-${req.id}`) as HTMLInputElement)?.value || ""; updateWalletRequest(req.id, "rejected", notes) }} className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 flex items-center gap-2"><XCircle className="w-4 h-4" />رفض</button>
                        </div>
                      </div>
                    )}
                    {req.adminNotes && (<div className="bg-blue-50 p-3 rounded-lg mt-3"><p className="text-sm text-blue-700">ملاحظات الإدارة: {req.adminNotes}</p></div>)}
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {/* Referrals Tab */}
        {activeTab === "referrals" && (
          <div>
            <h2 className="text-lg font-bold mb-4">إحصائيات الإحالات</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <div className="card text-center">
                <p className="text-3xl font-bold gradient-text">{totalReferrals}</p>
                <p className="text-slate-500 text-sm">إجمالي الإحالات</p>
              </div>
              <div className="card text-center">
                <p className="text-3xl font-bold text-emerald-600">${totalReferralEarnings.toFixed(2)}</p>
                <p className="text-slate-500 text-sm">أرباح الإحالات</p>
              </div>
              <div className="card text-center">
                <p className="text-3xl font-bold text-amber-600">{referralSettings.percentage}%</p>
                <p className="text-slate-500 text-sm">نسبة العمولة</p>
              </div>
            </div>
            <h3 className="font-bold mb-4">قائمة الإحالات</h3>
            <div className="space-y-4">
              {referrals.map((ref) => (
                <div key={ref.id} className="card">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <p className="font-bold">{ref.referredName || ref.referredEmail}</p>
                      <p className="text-sm text-slate-500">{new Date(ref.createdAt).toLocaleDateString("ar-SA")}</p>
                    </div>
                    <div className="bg-emerald-50 px-3 py-1 rounded-full">
                      <span className="text-emerald-600 text-sm font-medium">${ref.earnings.reduce((sum, e) => sum + e.amount, 0).toFixed(2)} أرباح</span>
                    </div>
                  </div>
                  {ref.earnings.length > 0 && (
                    <div className="space-y-2">
                      {ref.earnings.map((earning) => (
                        <div key={earning.id} className="flex justify-between items-center py-2 border-t border-slate-100">
                          <div><p className="text-sm text-slate-600">{earning.description}</p><p className="text-xs text-slate-400">{new Date(earning.createdAt).toLocaleDateString("ar-SA")}</p></div>
                          <span className="font-bold text-emerald-600">+${earning.amount.toFixed(2)}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Users Tab */}
        {activeTab === "users" && (
          <div>
            <h2 className="text-lg font-bold mb-4">إدارة المستخدمين</h2>
            <div className="bg-white rounded-2xl shadow-lg overflow-hidden border border-slate-100">
              <table className="w-full">
                <thead className="bg-slate-50"><tr><th className="px-4 py-3 text-right">المستخدم</th><th className="px-4 py-3 text-right">البريد</th><th className="px-4 py-3 text-right">كود الإحالة</th><th className="px-4 py-3 text-right">الرصيد</th><th className="px-4 py-3 text-right">الدور</th><th className="px-4 py-3 text-right">إجراءات</th></tr></thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u.id} className="border-t">
                      <td className="px-4 py-3"><div className="font-medium">{u.name || "بدون اسم"}</div></td>
                      <td className="px-4 py-3">{u.email}</td>
                      <td className="px-4 py-3"><span className="px-2 py-1 bg-violet-50 text-violet-600 rounded-lg text-xs font-mono">{u.referralCode}</span></td>
                      <td className="px-4 py-3">${u.wallet.toFixed(2)}</td>
                      <td className="px-4 py-3"><span className={`px-2 py-1 rounded-full text-xs ${u.role === "admin" ? "bg-violet-100 text-violet-800" : "bg-slate-100 text-slate-800"}`}>{u.role === "admin" ? "مشرف" : "عميل"}</span></td>
                      <td className="px-4 py-3">
                        <button onClick={() => toggleUserRole(u.id, u.role)} className={`p-2 rounded-lg flex items-center gap-1 transition ${u.role === "admin" ? "text-red-600 hover:bg-red-50" : "text-violet-600 hover:bg-violet-50"}`}>
                          <Shield className="w-4 h-4" />{u.role === "admin" ? "إزالة Admin" : "تعيين Admin"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Payments Tab - With Edit/Delete */}
        {activeTab === "payments" && (
          <div>
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-bold">طرق الدفع اليدوي</h2>
              <button onClick={addPaymentMethod} className="btn-primary flex items-center gap-2"><Plus className="w-4 h-4" />إضافة طريقة</button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {payments.map((method) => (
                <div key={method.id} className="card">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-bold">{method.name}</h3>
                    <div className="flex gap-1">
                      <button onClick={() => editPaymentMethod(method.id, method.name, method.details)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition" title="تعديل">
                        <Edit className="w-4 h-4" />
                      </button>
                      <button onClick={() => deletePaymentMethod(method.id)} className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition" title="حذف">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <p className="text-slate-600 text-sm mb-4">{method.details}</p>
                  <div className="flex justify-between items-center">
                    <span className={`px-2 py-1 rounded-full text-xs ${method.active ? "bg-emerald-100 text-emerald-800" : "bg-slate-100 text-slate-800"}`}>{method.active ? "نشط" : "معطل"}</span>
                    <button onClick={() => togglePaymentMethod(method.id, method.active)} className={`text-sm flex items-center gap-1 ${method.active ? "text-amber-600" : "text-emerald-600"}`}>
                      {method.active ? <ToggleRight className="w-5 h-5" /> : <ToggleLeft className="w-5 h-5" />}
                      {method.active ? "تعطيل" : "تفعيل"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Wallet Tab */}
        {activeTab === "wallet" && (
          <div>
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-bold">إدارة المحافظ</h2>
              <button onClick={addWalletBalance} className="btn-primary flex items-center gap-2"><Plus className="w-4 h-4" />إضافة رصيد يدوي</button>
            </div>
            <div className="card">
              <p className="text-slate-600 mb-4">يمكنك إضافة رصيد لمحفظة أي مستخدم مباشرة</p>
              <div className="bg-amber-50 p-4 rounded-lg border border-amber-200">
                <p className="text-sm text-amber-800">💡 استخدم زر "إضافة رصيد يدوي" وادخل بريد المستخدم والمبلغ المطلوب</p>
              </div>
            </div>
          </div>
        )}

        {/* Settings Tab */}
        {activeTab === "settings" && (
          <div className="space-y-6">
            <h2 className="text-lg font-bold mb-4">إعدادات المتجر</h2>

            <div className="card">
              <h3 className="font-bold text-lg mb-4 flex items-center gap-2"><Gift className="w-5 h-5 text-pink-600" />إعدادات نظام الإحالات</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl">
                  <div>
                    <p className="font-medium">حالة نظام الإحالات</p>
                    <p className="text-sm text-slate-500">تفعيل أو تعطيل نظام الإحالات</p>
                  </div>
                  <button onClick={toggleReferralSystem} className={`p-2 rounded-lg transition ${referralSettings.enabled ? "bg-emerald-100 text-emerald-600" : "bg-slate-200 text-slate-500"}`}>
                    {referralSettings.enabled ? <ToggleRight className="w-8 h-8" /> : <ToggleLeft className="w-8 h-8" />}
                  </button>
                </div>
                <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl">
                  <div>
                    <p className="font-medium">نسبة العمولة</p>
                    <p className="text-sm text-slate-500">النسبة التي يحصل عليها المستدعي</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-2xl font-bold text-violet-600">{referralSettings.percentage}%</span>
                    <button onClick={updateReferralPercentage} className="btn-secondary text-sm"><Percent className="w-4 h-4" />تعديل</button>
                  </div>
                </div>
              </div>
            </div>

            <div className="card">
              <h3 className="font-bold text-lg mb-4 flex items-center gap-2"><Settings className="w-5 h-5 text-slate-600" />معلومات المتجر</h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center p-3 bg-slate-50 rounded-lg">
                  <span className="text-slate-600">اسم المتجر</span>
                  <span className="font-bold">Imposta7il</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-slate-50 rounded-lg">
                  <span className="text-slate-600">عدد المنتجات</span>
                  <span className="font-bold">{products.length}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-slate-50 rounded-lg">
                  <span className="text-slate-600">عدد المستخدمين</span>
                  <span className="font-bold">{totalUsers}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-slate-50 rounded-lg">
                  <span className="text-slate-600">إجمالي الإيرادات</span>
                  <span className="font-bold text-emerald-600">${totalRevenue.toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <Footer />
    </div>
  )
}
