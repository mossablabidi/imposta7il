"use client"

import Image from "next/image"
import { ShoppingCart, Eye } from "lucide-react"
import { Product } from "@/types"

interface Props {
  product: Product
}

export default function ProductCard({ product }: Props) {
  const addToCart = () => {
    const cart = JSON.parse(localStorage.getItem("cart") || "[]")
    const existing = cart.find((item: any) => item.productId === product.id)

    if (existing) {
      existing.quantity += 1
    } else {
      cart.push({ productId: product.id, quantity: 1, product })
    }

    localStorage.setItem("cart", JSON.stringify(cart))
    window.dispatchEvent(new Event("storage"))

    const toast = document.createElement("div")
    toast.className = "fixed top-24 left-1/2 -translate-x-1/2 bg-emerald-500 text-white px-6 py-3 rounded-xl shadow-lg z-50 animate-bounce font-medium"
    toast.textContent = "✓ تمت الإضافة للسلة!"
    document.body.appendChild(toast)
    setTimeout(() => toast.remove(), 2000)
  }

  return (
    <div className="card group overflow-hidden">
      <div className="relative h-48 bg-gradient-to-br from-slate-100 to-slate-200 rounded-xl mb-4 overflow-hidden">
        <Image
          src={product.image || "/placeholder.jpg"}
          alt={product.name}
          fill
          className="object-cover group-hover:scale-110 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        <div className="absolute bottom-3 left-3 right-3 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <button 
            onClick={addToCart}
            className="flex-1 bg-white text-slate-900 px-3 py-2 rounded-lg text-sm font-bold hover:bg-violet-50 transition flex items-center justify-center gap-2"
          >
            <ShoppingCart className="w-4 h-4" />
            إضافة للسلة
          </button>
        </div>
      </div>

      <div className="flex items-center gap-2 mb-2">
        <span className="px-2.5 py-1 bg-violet-50 text-violet-600 text-xs rounded-lg font-bold">
          {product.category}
        </span>
      </div>

      <h3 className="font-bold text-lg mb-2 text-slate-900 line-clamp-1">{product.name}</h3>
      <p className="text-slate-500 text-sm mb-4 line-clamp-2 leading-relaxed">{product.description}</p>

      <div className="flex justify-between items-center pt-3 border-t border-slate-100">
        <div>
          <span className="text-xs text-slate-400">السعر</span>
          <p className="text-xl font-bold gradient-text">${product.price.toFixed(2)}</p>
        </div>
        <button 
          onClick={addToCart}
          className="bg-gradient-to-r from-violet-600 to-indigo-600 text-white p-3 rounded-xl hover:shadow-lg hover:shadow-violet-500/25 hover:scale-105 transition-all duration-300"
        >
          <ShoppingCart className="w-5 h-5" />
        </button>
      </div>
    </div>
  )
}
