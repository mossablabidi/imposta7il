"use client"

import { useState, useRef } from "react"
import { useRouter } from "next/navigation"
import Header from "@/components/ui/Header"
import Footer from "@/components/ui/Footer"
import { Upload, ImageIcon, X } from "lucide-react"

export default function NewProductPage() {
  const [name, setName] = useState("")
  const [description, setDescription] = useState("")
  const [price, setPrice] = useState("")
  const [category, setCategory] = useState("templates")
  const [imagePreview, setImagePreview] = useState("")
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [loading, setLoading] = useState(false)
  const [uploading, setUploading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const router = useRouter()

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setImageFile(file)
      const reader = new FileReader()
      reader.onloadend = () => {
        setImagePreview(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const uploadImage = async (): Promise<string> => {
    if (!imageFile) return "/placeholder.jpg"

    setUploading(true)
    const token = localStorage.getItem("token")
    const formData = new FormData()
    formData.append("file", imageFile)
    formData.append("folder", "products")

    try {
      const res = await fetch("/api/upload", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      })
      const data = await res.json()
      setUploading(false)
      return data.url || "/placeholder.jpg"
    } catch {
      setUploading(false)
      return "/placeholder.jpg"
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    const token = localStorage.getItem("token")
    if (!token) {
      router.push("/login")
      return
    }

    try {
      const imageUrl = await uploadImage()

      const res = await fetch("/api/products", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name,
          description,
          price: parseFloat(price),
          category,
          image: imageUrl,
          active: true,
        }),
      })

      if (res.ok) {
        alert("تم إضافة المنتج!")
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

  return (
    <div className="min-h-screen bg-slate-50">
      <Header />
      <div className="max-w-2xl mx-auto px-4 py-8 pt-24">
        <h1 className="text-2xl font-bold mb-6">إضافة منتج جديد</h1>
        <div className="card">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">اسم المنتج</label>
              <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="input" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">الوصف</label>
              <textarea value={description} onChange={(e) => setDescription(e.target.value)} className="input h-32" required />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">السعر ($)</label>
                <input type="number" step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} className="input" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">القسم</label>
                <select value={category} onChange={(e) => setCategory(e.target.value)} className="input">
                  <option value="templates">قوالب</option>
                  <option value="courses">دورات</option>
                  <option value="designs">تصاميم</option>
                  <option value="ebooks">كتب إلكترونية</option>
                  <option value="software">برامج</option>
                </select>
              </div>
            </div>

            {/* Image Upload */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">صورة المنتج</label>
              <div 
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-slate-300 rounded-xl p-8 text-center cursor-pointer hover:border-violet-500 hover:bg-violet-50 transition"
              >
                {imagePreview ? (
                  <div className="relative">
                    <img src={imagePreview} alt="Preview" className="max-h-48 mx-auto rounded-lg" />
                    <button 
                      type="button"
                      onClick={(e) => { e.stopPropagation(); setImagePreview(""); setImageFile(null); }}
                      className="absolute top-2 right-2 bg-red-500 text-white p-1 rounded-full"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <div>
                    <ImageIcon className="w-12 h-12 text-slate-400 mx-auto mb-3" />
                    <p className="text-slate-600 font-medium">اضغط لرفع صورة</p>
                    <p className="text-slate-400 text-sm">أو اسحب الصورة هنا</p>
                  </div>
                )}
              </div>
              <input 
                ref={fileInputRef}
                type="file" 
                accept="image/*" 
                onChange={handleImageChange}
                className="hidden"
              />
            </div>

            <div className="flex gap-4">
              <button type="submit" disabled={loading || uploading} className="btn-primary flex-1">
                {uploading ? "جاري رفع الصورة..." : loading ? "جاري..." : "إضافة المنتج"}
              </button>
              <button type="button" onClick={() => router.push("/admin")} className="btn-secondary">
                إلغاء
              </button>
            </div>
          </form>
        </div>
      </div>
      <Footer />
    </div>
  )
}
