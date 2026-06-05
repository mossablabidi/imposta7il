"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import Header from "@/components/ui/Header"
import Footer from "@/components/ui/Footer"
import { CartItem, PaymentMethod } from "@/types"
import { Trash2, Minus, Plus, ShoppingBag, CreditCard, ArrowRight } from "lucide-react"

export default function CartPage() {
  const [cart, setCart] = useState<CartItem[]>([])
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([])
  const [selectedMethod, setSelectedMethod] = useState("wallet")
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem("cart") || "[]")
    setCart(stored)
    fetch("/api/payments").then((r) => r.json()).then(setPaymentMethods)
  }, [])

  const updateQuantity = (productId: string, delta: number) => {
    const updated = cart.map((item) => item.productId === productId ? { ...item, quantity: Math.max(1, item.quantity + delta) } : item)
    setCart(updated)
    localStorage.setItem("cart", JSON.stringify(updated))
  }

  const removeItem = (productId: string) => {
    const updated = cart.filter((item) => item.productId !== productId)
    setCart(updated)
    localStorage.setItem("cart", JSON.stringify(updated))
  }

  const total = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0)

  const handleCheckout = async () => {
    const token = localStorage.getItem("token")
    if (!token) { alert("يرجى تسجيل الدخول أولاً"); router.push("/login"); return }
    if (cart.length === 0) { alert("السلة فارغة"); return }

    setLoading(true)
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ 
          items: cart.map((item) => ({ 
            productId: item.productId, 
            price: item.product.price, 
            quantity: item.quantity 
          })), 
          paymentMethod: selectedMethod, 
          total 
        }),
      })
      const data = await res.json()
      if (res.ok) {
        localStorage.removeItem("cart")
        if (selectedMethod === "wallet") { 
          const user = JSON.parse(localStorage.getItem("user") || "{}")
          user.wallet -= total
          localStorage.setItem("user", JSON.stringify(user))
        }
        alert("تم إنشاء الطلب بنجاح!")
        router.push("/orders")
      } else { 
        alert(data.error || "حدث خطأ") 
      }
    } catch { 
      alert("حدث خطأ في الاتصال") 
    } finally { 
      setLoading(false) 
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Header />

      <div className="max-w-4xl mx-auto px-4 py-8 pt-24">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-12 h-12 bg-gradient-to-br from-violet-600 to-indigo-600 rounded-xl flex items-center justify-center">
            <ShoppingBag className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">سلة التسوق</h1>
            <p className="text-slate-500 text-sm">{cart.length} منتجات في سلتك</p>
          </div>
        </div>

        {cart.length === 0 ? (
          <div className="card text-center py-16">
            <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <ShoppingBag className="w-10 h-10 text-slate-400" />
            </div>
            <p className="text-slate-500 text-lg mb-6">السلة فارغة</p>
            <button onClick={() => router.push("/")} className="btn-primary">تصفح المنتجات</button>
          </div>
        ) : (
          <div className="grid md:grid-cols-3 gap-6">
            <div className="md:col-span-2 space-y-4">
              {cart.map((item) => (
                <div key={item.productId} className="card flex gap-4 p-4">
                  <div className="relative w-24 h-24 flex-shrink-0 bg-gradient-to-br from-slate-100 to-slate-200 rounded-xl overflow-hidden">
                    <Image src={item.product.image || "/placeholder.jpg"} alt={item.product.name} fill className="object-cover" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-bold text-slate-900">{item.product.name}</h3>
                    <p className="text-violet-600 font-bold text-lg mt-1">${item.product.price.toFixed(2)}</p>
                    <div className="flex items-center gap-3 mt-3">
                      <button onClick={() => updateQuantity(item.productId, -1)} className="w-8 h-8 bg-slate-100 rounded-lg flex items-center justify-center hover:bg-slate-200 transition">
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="font-bold w-8 text-center">{item.quantity}</span>
                      <button onClick={() => updateQuantity(item.productId, 1)} className="w-8 h-8 bg-slate-100 rounded-lg flex items-center justify-center hover:bg-slate-200 transition">
                        <Plus className="w-4 h-4" />
                      </button>
                      <button onClick={() => removeItem(item.productId)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition mr-auto">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="card h-fit sticky top-24">
              <h2 className="font-bold text-lg mb-4 flex items-center gap-2">
                <CreditCard className="w-5 h-5" />
                ملخص الطلب
              </h2>

              <div className="space-y-3 mb-6">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">المجموع الفرعي</span>
                  <span className="font-medium">${total.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">الضرائب</span>
                  <span className="font-medium">$0.00</span>
                </div>
                <div className="border-t pt-3 flex justify-between">
                  <span className="font-bold">الإجمالي</span>
                  <span className="font-bold text-xl gradient-text">${total.toFixed(2)}</span>
                </div>
              </div>

              <div className="mb-6">
                <label className="block text-sm font-medium mb-3">طريقة الدفع</label>
                <div className="space-y-2">
                  <label className="flex items-center gap-3 p-3 border-2 border-slate-200 rounded-xl cursor-pointer hover:border-violet-300 transition">
                    <input type="radio" name="payment" value="wallet" checked={selectedMethod === "wallet"} onChange={(e) => setSelectedMethod(e.target.value)} />
                    <div className="w-8 h-8 bg-emerald-100 rounded-lg flex items-center justify-center">
                      <CreditCard className="w-4 h-4 text-emerald-600" />
                    </div>
                    <div>
                      <span className="font-medium block">المحفظة الإلكترونية</span>
                      <span className="text-xs text-slate-500">دفع سريع وآمن</span>
                    </div>
                  </label>
                  {paymentMethods.map((method) => (
                    <label key={method.id} className="flex items-center gap-3 p-3 border-2 border-slate-200 rounded-xl cursor-pointer hover:border-violet-300 transition">
                      <input type="radio" name="payment" value={method.name} checked={selectedMethod === method.name} onChange={(e) => setSelectedMethod(e.target.value)} />
                      <div className="w-8 h-8 bg-violet-100 rounded-lg flex items-center justify-center">
                        <span className="text-violet-600 font-bold text-xs">{method.name[0]}</span>
                      </div>
                      <span className="font-medium">{method.name}</span>
                    </label>
                  ))}
                </div>
              </div>

              {selectedMethod !== "wallet" && (
                <div className="bg-amber-50 p-4 rounded-xl mb-4 text-sm border border-amber-200">
                  <p className="font-bold text-amber-800 mb-1">تعليمات الدفع اليدوي:</p>
                  {paymentMethods.find((m) => m.name === selectedMethod)?.details.split("\n").map((line, i) => (
                    <p key={i} className="text-amber-700">{line}</p>
                  ))}
                  <p className="mt-2 text-amber-600 text-xs">سيتم مراجعة طلبك من قبل الإدارة</p>
                </div>
              )}

              <button onClick={handleCheckout} disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2">
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    إتمام الشراء
                    <ArrowRight className="w-5 h-5" />
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </div>

      <Footer />
    </div>
  )
}
