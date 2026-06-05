"use client"

import { useState, useEffect } from "react"
import { useRouter, useParams } from "next/navigation"
import Header from "@/components/ui/Header"
import { Product } from "@/types"

export default function EditProductPage() {
  const [product, setProduct] = useState<Product | null>(null)
  const [loading, setLoading] = useState(false)
  const [loadLoading, setLoadLoading] = useState(true)
  const router = useRouter()
  const params = useParams()
  const id = params.id as string

  useEffect(() => {
    fetch("/api/products")
      .then((r) => r.json())
      .then((products: Product[]) => {
        const found = products.find((p) => p.id === id)
        if (found) setProduct(found)
        setLoadLoading(false)
      })
  }, [id])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!product) return
    setLoading(true)

    const token = localStorage.getItem("token")
    try {
      const res = await fetch(`/api/products/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(product),
      })

      if (res.ok) {
        alert("تم تحديث المنتج!")
        router.push("/admin")
      } else {
        alert("حدث خطأ")
      }
    } catch {
      alert("حدث خطأ في الاتصال")
    } finally {
      setLoading(false)
    }
  }

  if (loadLoading) return <div className="text-center py-12">جاري التحميل...</div>
  if (!product) return <div className="text-center py-12">المنتج غير موجود</div>

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <div className="max-w-2xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold mb-6">تعديل المنتج</h1>
        <div className="card">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">اسم المنتج</label>
              <input
                type="text"
                value={product.name}
                onChange={(e) => setProduct({ ...product, name: e.target.value })}
                className="input"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">الوصف</label>
              <textarea
                value={product.description}
                onChange={(e) => setProduct({ ...product, description: e.target.value })}
                className="input h-32"
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">السعر ($)</label>
                <input
                  type="number"
                  step="0.01"
                  value={product.price}
                  onChange={(e) => setProduct({ ...product, price: parseFloat(e.target.value) })}
                  className="input"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">القسم</label>
                <select
                  value={product.category}
                  onChange={(e) => setProduct({ ...product, category: e.target.value })}
                  className="input"
                >
                  <option value="templates">قوالب</option>
                  <option value="courses">دورات</option>
                  <option value="designs">تصاميم</option>
                  <option value="ebooks">كتب إلكترونية</option>
                  <option value="software">برامج</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">رابط الصورة</label>
              <input
                type="text"
                value={product.image}
                onChange={(e) => setProduct({ ...product, image: e.target.value })}
                className="input"
              />
            </div>
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={product.active}
                onChange={(e) => setProduct({ ...product, active: e.target.checked })}
                id="active"
              />
              <label htmlFor="active">المنتج نشط</label>
            </div>
            <div className="flex gap-4">
              <button type="submit" disabled={loading} className="btn-primary flex-1">
                {loading ? "جاري..." : "حفظ التغييرات"}
              </button>
              <button
                type="button"
                onClick={() => router.push("/admin")}
                className="btn-secondary"
              >
                إلغاء
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
