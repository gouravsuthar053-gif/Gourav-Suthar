
import React from 'react';
import { Product } from '../types';
import { Star, Heart, Zap, Share2 } from 'lucide-react';

interface ProductCardProps {
  product: Product;
  onAddToCart: (product: Product) => void;
  onWishlist: (product: Product) => void;
  isWishlisted?: boolean;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, onAddToCart, onWishlist, isWishlisted }) => {
  const discount = product.originalPrice 
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100) 
    : 0;

  const handleShare = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (navigator.share) {
      try {
        await navigator.share({
          title: product.name,
          text: `Check out this ${product.woodType} masterpiece on Timber & Soul!`,
          url: window.location.href,
        });
      } catch (err) {
        console.log('Share failed', err);
      }
    } else {
      navigator.clipboard.writeText(window.location.href);
      alert('Link copied to clipboard!');
    }
  };

  return (
    <div className="group bg-white rounded flex flex-col h-full hover:shadow-2xl transition-all duration-300 cursor-pointer p-4 relative border border-transparent hover:border-stone-100">
      <div className="absolute top-4 right-4 z-10 flex flex-col gap-2">
        <button 
          onClick={(e) => { e.stopPropagation(); onWishlist(product); }}
          className={`p-2 rounded-full bg-white shadow-md transition-colors ${isWishlisted ? 'text-red-500' : 'text-stone-300 hover:text-red-200'}`}
        >
          <Heart size={16} fill={isWishlisted ? 'currentColor' : 'none'} />
        </button>
        <button 
          onClick={handleShare}
          className="p-2 rounded-full bg-white shadow-md text-stone-300 hover:text-blue-500 transition-colors"
        >
          <Share2 size={16} />
        </button>
      </div>

      <div className="relative aspect-[4/5] overflow-hidden mb-4">
        <img 
          src={product.image} 
          alt={product.name}
          className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500"
        />
      </div>
      
      <div className="flex flex-col flex-grow">
        <h3 className="text-sm font-medium text-stone-600 mb-1 group-hover:text-blue-600 line-clamp-1">{product.name}</h3>
        
        <div className="flex items-center gap-2 mb-2">
          <div className="bg-green-700 text-white text-[10px] px-1.5 py-0.5 rounded flex items-center gap-0.5 font-bold">
            {product.rating} <Star size={10} fill="currentColor" />
          </div>
          <span className="text-[10px] text-stone-400 font-bold uppercase">({product.reviewCount.toLocaleString()} Reviews)</span>
          {product.isAssured && (
             <div className="ml-auto flex items-center gap-0.5 text-[8px] font-black italic bg-blue-100 text-blue-800 px-1 py-0.5 rounded">
               TIMBER<span className="text-blue-600">ASSURED</span>
             </div>
          )}
        </div>

        <div className="flex items-center gap-2 mb-3">
          <span className="text-lg font-black text-stone-900">₹{product.price.toLocaleString()}</span>
          {product.originalPrice && (
            <>
              <span className="text-xs text-stone-400 line-through">₹{product.originalPrice.toLocaleString()}</span>
              <span className="text-xs text-green-600 font-bold">{discount}% off</span>
            </>
          )}
        </div>

        <div className="text-[10px] text-stone-500 font-medium space-x-2 mb-4">
          <span>{product.woodType} Wood</span>
          <span>•</span>
          <span className="text-green-600">Free delivery</span>
        </div>

        <button 
          onClick={(e) => { e.stopPropagation(); onAddToCart(product); }}
          className="mt-auto w-full bg-[#2d241e] text-white py-2 rounded text-xs font-black uppercase tracking-tighter flex items-center justify-center gap-2 hover:bg-[#d4a373] hover:text-[#2d241e] transition-colors"
        >
          <Zap size={14} fill="currentColor" /> Add to Cart
        </button>
      </div>
    </div>
  );
};
