
import React, { useState } from 'react';
import { Product, CartItem } from '../types';
import { 
  Star, Heart, ShoppingCart, Zap, ShieldCheck, Truck, RefreshCcw, 
  MapPin, ArrowLeft, MessageSquare, Share2, Droplets, Sun, 
  ThermometerSun, ShieldAlert, Sparkles, Wind
} from 'lucide-react';

interface ProductDetailProps {
  product: Product;
  onAddToCart: (product: Product) => void;
  onBuyNow: (product: Product) => void;
  onBack: () => void;
  onWishlist: (product: Product) => void;
  isWishlisted: boolean;
}

export const ProductDetail: React.FC<ProductDetailProps> = ({ 
  product, onAddToCart, onBuyNow, onBack, onWishlist, isWishlisted 
}) => {
  const [pincode, setPincode] = useState('');
  const [deliveryDate, setDeliveryDate] = useState<string | null>(null);

  const checkDelivery = () => {
    if (pincode.length === 6) {
      const date = new Date();
      date.setDate(date.getDate() + 4);
      setDeliveryDate(date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }));
    }
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Timber & Soul - ${product.name}`,
          text: product.description,
          url: window.location.href,
        });
      } catch (err) {
        console.log('Share failed', err);
      }
    }
  };

  const discount = product.originalPrice 
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100) 
    : 0;

  return (
    <div className="bg-white min-h-screen animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="max-w-7xl mx-auto px-4 lg:px-8 py-6">
        <div className="flex items-center justify-between mb-8">
          <button onClick={onBack} className="flex items-center gap-2 text-stone-500 hover:text-[#2d241e] transition-colors group">
            <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
            <span className="text-sm font-bold uppercase tracking-widest">Back to Gallery</span>
          </button>
          <button 
            onClick={handleShare}
            className="flex items-center gap-2 text-stone-400 hover:text-blue-600 transition-colors"
          >
            <Share2 size={20} />
            <span className="text-xs font-black uppercase tracking-widest">Share Masterpiece</span>
          </button>
        </div>

        <div className="flex flex-col lg:flex-row gap-12">
          {/* Left: Image Gallery */}
          <div className="w-full lg:w-1/2 sticky top-32 h-fit">
            <div className="relative aspect-square rounded-xl overflow-hidden bg-stone-50 border border-stone-100 shadow-sm group">
              <img 
                src={product.image} 
                className="w-full h-full object-contain p-8 group-hover:scale-110 transition-transform duration-700" 
                alt={product.name} 
              />
              <button 
                onClick={() => onWishlist(product)}
                className={`absolute top-6 right-6 p-3 rounded-full bg-white shadow-xl transition-all ${isWishlisted ? 'text-red-500 scale-110' : 'text-stone-300 hover:text-red-400'}`}
              >
                <Heart size={24} fill={isWishlisted ? 'currentColor' : 'none'} />
              </button>
              {discount > 0 && (
                <div className="absolute top-6 left-6 bg-green-600 text-white text-xs font-black px-3 py-1 rounded-full">
                  SAVE {discount}%
                </div>
              )}
            </div>
            
            <div className="grid grid-cols-4 gap-4 mt-4">
              {[1,2,3,4].map(i => (
                <div key={i} className="aspect-square rounded-lg border border-stone-200 bg-stone-50 overflow-hidden opacity-50 hover:opacity-100 cursor-pointer transition-opacity">
                  <img src={product.image} className="w-full h-full object-cover" alt="" />
                </div>
              ))}
            </div>
          </div>

          {/* Right: Product Info */}
          <div className="w-full lg:w-1/2">
            <div className="mb-2 flex items-center gap-2">
              <span className="text-[#d4a373] text-[10px] font-black uppercase tracking-widest">{product.category}</span>
              <span className="text-stone-300">•</span>
              <span className="text-stone-400 text-[10px] font-bold uppercase tracking-widest">{product.woodType} Wood</span>
            </div>
            
            <h1 className="text-4xl font-black text-[#2d241e] leading-tight mb-4 italic tracking-tighter">
              {product.name}
            </h1>

            <div className="flex items-center gap-4 mb-6">
              <div className="bg-green-700 text-white text-sm px-2 py-0.5 rounded flex items-center gap-1 font-bold">
                {product.rating} <Star size={12} fill="currentColor" />
              </div>
              <span className="text-stone-400 text-xs font-bold uppercase tracking-widest underline cursor-pointer">
                {product.reviewCount} Ratings & Reviews
              </span>
              {product.isAssured && (
                <div className="flex items-center gap-1 text-[10px] font-black italic bg-blue-50 text-blue-700 px-2 py-1 rounded border border-blue-100">
                  TIMBER<span className="text-blue-500">ASSURED</span>
                </div>
              )}
            </div>

            <div className="flex items-baseline gap-4 mb-8">
              <span className="text-4xl font-black text-[#2d241e]">₹{product.price.toLocaleString()}</span>
              {product.originalPrice && (
                <>
                  <span className="text-xl text-stone-400 line-through">₹{product.originalPrice.toLocaleString()}</span>
                  <span className="text-green-600 font-bold text-lg">{discount}% OFF</span>
                </>
              )}
            </div>

            {/* Buying Actions */}
            <div className="flex flex-col sm:flex-row gap-4 mb-10">
              <button 
                onClick={() => onAddToCart(product)}
                className="flex-1 bg-white border-2 border-[#2d241e] text-[#2d241e] py-4 rounded-lg font-black uppercase tracking-widest hover:bg-stone-50 transition-colors flex items-center justify-center gap-3 shadow-sm"
              >
                <ShoppingCart size={20} /> Add to Cart
              </button>
              <button 
                onClick={() => onBuyNow(product)}
                className="flex-1 bg-[#d4a373] text-[#2d241e] py-4 rounded-lg font-black uppercase tracking-widest hover:bg-[#c49262] transition-colors flex items-center justify-center gap-3 shadow-lg"
              >
                <Zap size={20} fill="currentColor" /> Buy Now
              </button>
            </div>

            {/* Delivery Widget */}
            <div className="bg-stone-50 rounded-xl p-6 border border-stone-100 mb-10">
               <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xs font-black uppercase text-stone-500 tracking-widest flex items-center gap-2">
                    <Truck size={16} /> Delivery Options
                  </h3>
                  <a 
                    href="https://www.google.com/maps/search/Timber+Soul+Warehouse+Bangalore" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 text-[10px] text-blue-600 font-bold hover:underline"
                  >
                    <MapPin size={12} /> Bangalore 560103
                  </a>
               </div>
               <div className="flex gap-2 mb-4">
                  <input 
                    type="text" 
                    placeholder="Enter Pincode" 
                    maxLength={6}
                    className="flex-grow bg-white border border-stone-200 px-4 py-2 text-sm rounded outline-none focus:border-[#d4a373]"
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                  />
                  <button onClick={checkDelivery} className="text-[#d4a373] text-xs font-black uppercase hover:underline">Check</button>
               </div>
               {deliveryDate && (
                 <p className="text-xs text-green-700 font-bold mb-4">Delivery by {deliveryDate} | <span className="text-stone-400 font-normal">Free Delivery</span></p>
               )}
               <div className="grid grid-cols-2 gap-4">
                  <div className="flex items-center gap-2 text-[10px] font-bold text-stone-500">
                    <RefreshCcw size={14} className="text-stone-300" /> 7 Days Replacement
                  </div>
                  <div className="flex items-center gap-2 text-[10px] font-bold text-stone-500">
                    <ShieldCheck size={14} className="text-stone-300" /> Artisan Warranty
                  </div>
               </div>
            </div>

            {/* Tabs / Detailed Sections */}
            <div className="space-y-8">
               <section>
                  <h3 className="text-lg font-black italic mb-4 text-[#2d241e]">The Artisan's Narrative</h3>
                  <p className="text-sm text-stone-600 leading-relaxed font-medium">{product.description}</p>
               </section>

               {product.specifications && (
                 <section>
                    <h3 className="text-xs font-black uppercase tracking-widest text-stone-400 mb-4">Technical Specifications</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-y-4 gap-x-12 border-t border-stone-100 pt-4">
                       {product.specifications.map((spec, i) => (
                         <div key={i} className="flex justify-between border-b border-stone-50 pb-2">
                            <span className="text-xs text-stone-400 font-bold uppercase">{spec.label}</span>
                            <span className="text-xs text-stone-800 font-black">{spec.value}</span>
                         </div>
                       ))}
                    </div>
                 </section>
               )}

               {/* New Wood Care Guide Section */}
               <section className="bg-stone-50 p-8 rounded-xl border border-stone-100">
                  <h3 className="text-xl font-black italic mb-6 text-[#2d241e] flex items-center gap-3">
                    <Sparkles className="text-[#d4a373]" size={24} /> Artisan's Wood Care Guide
                  </h3>
                  
                  <div className="grid grid-cols-1 gap-6 mb-8">
                    {/* Teak Care */}
                    <div className="bg-white p-5 rounded-lg border border-stone-200 shadow-sm">
                      <div className="flex items-center gap-2 mb-3">
                        <div className="w-8 h-8 bg-amber-50 rounded-full flex items-center justify-center text-amber-700">
                          <Droplets size={16} />
                        </div>
                        <h4 className="text-sm font-black uppercase tracking-wider text-stone-800">Golden Teak Care</h4>
                      </div>
                      <p className="text-xs text-stone-600 leading-relaxed">
                        Teak is rich in natural oils. For daily cleaning, use a damp lint-free cloth. Avoid generic furniture polishes; if the wood looks dry after years of use, apply a thin coat of <span className="font-bold">Teak Oil</span> to restore its natural golden glow.
                      </p>
                    </div>

                    {/* Walnut Care */}
                    <div className="bg-white p-5 rounded-lg border border-stone-200 shadow-sm">
                      <div className="flex items-center gap-2 mb-3">
                        <div className="w-8 h-8 bg-stone-100 rounded-full flex items-center justify-center text-stone-700">
                          <Wind size={16} />
                        </div>
                        <h4 className="text-sm font-black uppercase tracking-wider text-stone-800">Black Walnut Care</h4>
                      </div>
                      <p className="text-xs text-stone-600 leading-relaxed">
                        Walnut thrives when kept away from excessive heat. Dust regularly with a microfiber cloth. To maintain its deep chocolate hue, treat every 6 months with a <span className="font-bold">Natural Beeswax</span> finish. Never use silicon-based cleaners.
                      </p>
                    </div>

                    {/* Oak Care */}
                    <div className="bg-white p-5 rounded-lg border border-stone-200 shadow-sm">
                      <div className="flex items-center gap-2 mb-3">
                        <div className="w-8 h-8 bg-orange-50 rounded-full flex items-center justify-center text-orange-700">
                          <Sun size={16} />
                        </div>
                        <h4 className="text-sm font-black uppercase tracking-wider text-stone-800">White Oak Care</h4>
                      </div>
                      <p className="text-xs text-stone-600 leading-relaxed">
                        Oak has open pores which trap dust. Wipe along the grain. Protect from direct sunlight to prevent silvering or UV fading. Use coasters religiously; Oak is susceptible to <span className="font-bold">Tannin Staining</span> if wet iron or standing water is left on the surface.
                      </p>
                    </div>
                  </div>

                  {/* General Protection Tips */}
                  <div className="border-t border-stone-200 pt-6">
                    <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-stone-400 mb-4">Universal Maintenance Protocol</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="flex gap-3">
                        <ThermometerSun size={18} className="text-[#d4a373] shrink-0" />
                        <div>
                          <p className="text-[10px] font-black uppercase text-stone-800 mb-1">Climate Control</p>
                          <p className="text-[10px] text-stone-500 font-medium">Keep humidity between 40-50% to prevent warping or cracking.</p>
                        </div>
                      </div>
                      <div className="flex gap-3">
                        <ShieldAlert size={18} className="text-[#d4a373] shrink-0" />
                        <div>
                          <p className="text-[10px] font-black uppercase text-stone-800 mb-1">Liquid Defense</p>
                          <p className="text-[10px] text-stone-500 font-medium">Blot spills immediately. Never wipe in circles; always follow the grain.</p>
                        </div>
                      </div>
                    </div>
                  </div>
               </section>

               <section>
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-lg font-black italic text-[#2d241e]">Customer Journeys</h3>
                    <button className="text-[10px] font-black uppercase text-[#d4a373] border border-[#d4a373] px-3 py-1 rounded hover:bg-[#d4a373] hover:text-white transition-all">Write Review</button>
                  </div>
                  
                  {product.reviews ? (
                    <div className="space-y-6">
                      {product.reviews.map(review => (
                        <div key={review.id} className="border-b border-stone-50 pb-6">
                           <div className="flex items-center gap-3 mb-2">
                              <div className="bg-green-700 text-white text-[10px] px-1.5 py-0.5 rounded flex items-center gap-0.5 font-bold">
                                {review.rating} <Star size={10} fill="currentColor" />
                              </div>
                              <span className="text-xs font-black text-stone-800">{review.user}</span>
                              <span className="text-[10px] text-stone-400 ml-auto">{review.date}</span>
                           </div>
                           <p className="text-sm text-stone-600 italic">"{review.comment}"</p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="bg-stone-50 p-6 rounded-lg text-center">
                       <MessageSquare size={32} className="mx-auto text-stone-200 mb-2" />
                       <p className="text-xs text-stone-400 font-bold uppercase">Be the first artisan to review this piece</p>
                    </div>
                  )}
               </section>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
