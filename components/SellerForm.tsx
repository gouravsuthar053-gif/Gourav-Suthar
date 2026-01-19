
import React, { useState } from 'react';
import { Product, Category } from '../types';
import { CATEGORIES, WOOD_TYPES } from '../constants';
import { PlusCircle, Image as ImageIcon, AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';

interface SellerFormProps {
  onAddProduct: (product: Product) => void;
}

export const SellerForm: React.FC<SellerFormProps> = ({ onAddProduct }) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [formData, setFormData] = useState<Partial<Product>>({
    name: '',
    category: 'Furniture',
    price: 0,
    description: '',
    woodType: 'Teak',
    image: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.price || !formData.image) {
      alert("Please fill in all required fields including the image URL.");
      return;
    }

    setIsSubmitting(true);

    // Simulate artisan processing time for better UX feel
    setTimeout(() => {
      const newProduct: Product = {
        id: Date.now().toString(),
        name: formData.name || '',
        category: (formData.category as Category) || 'Furniture',
        price: Number(formData.price),
        originalPrice: Number(formData.price) * 1.25, // Mock discount for marketplace feel
        description: formData.description || '',
        woodType: formData.woodType || 'Teak',
        image: formData.image || '',
        rating: 5.0,
        reviewCount: 0,
        isAssured: true
      };

      onAddProduct(newProduct);
      
      setIsSubmitting(false);
      setIsSuccess(true);
      
      // Reset form
      setFormData({
        name: '',
        category: 'Furniture',
        price: 0,
        description: '',
        woodType: 'Teak',
        image: ''
      });

      // Reset success state after 3 seconds
      setTimeout(() => setIsSuccess(false), 3000);
    }, 1200);
  };

  return (
    <div className="bg-white border border-stone-200 rounded-sm shadow-sm p-8 relative overflow-hidden">
      {/* Success Overlay Border */}
      {isSuccess && (
        <div className="absolute inset-0 border-4 border-green-500/20 pointer-events-none animate-pulse" />
      )}

      <h3 className="text-xl font-black mb-8 border-b border-stone-100 pb-4 italic uppercase tracking-tighter flex items-center justify-between">
        List a New Masterpiece
        {isSuccess && (
          <span className="text-green-600 text-[10px] font-black tracking-widest flex items-center gap-1 animate-in slide-in-from-right-4">
            <CheckCircle2 size={14} /> LIVE ON STOREFRONT
          </span>
        )}
      </h3>
      
      <form onSubmit={handleSubmit} className="space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Left Column: Basic Information */}
          <div className="space-y-6">
            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase text-stone-400 tracking-widest">Product Name</label>
              <input 
                type="text" 
                required 
                disabled={isSubmitting}
                value={formData.name} 
                onChange={e => setFormData({...formData, name: e.target.value})} 
                className="w-full border-b border-stone-200 py-3 outline-none text-sm font-bold focus:border-[#d4a373] transition-colors disabled:opacity-50" 
                placeholder="e.g. Heritage Walnut Coffee Table" 
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase text-stone-400 tracking-widest">Price (₹)</label>
                <input 
                  type="number" 
                  required 
                  disabled={isSubmitting}
                  value={formData.price || ''} 
                  onChange={e => setFormData({...formData, price: Number(e.target.value)})} 
                  className="w-full border-b border-stone-200 py-3 outline-none text-sm font-bold focus:border-[#d4a373] transition-colors disabled:opacity-50" 
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase text-stone-400 tracking-widest">Category</label>
                <select 
                  disabled={isSubmitting}
                  className="w-full border-b border-stone-200 py-3 outline-none text-sm font-bold cursor-pointer disabled:opacity-50"
                  value={formData.category}
                  onChange={e => setFormData({...formData, category: e.target.value as Category})}
                >
                  {CATEGORIES.filter(c => c !== 'All').map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase text-stone-400 tracking-widest">Wood Type</label>
              <select 
                disabled={isSubmitting}
                className="w-full border-b border-stone-200 py-3 outline-none text-sm font-bold cursor-pointer disabled:opacity-50"
                value={formData.woodType}
                onChange={e => setFormData({...formData, woodType: e.target.value})}
              >
                {WOOD_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase text-stone-400 tracking-widest">Detailed Description</label>
              <textarea 
                disabled={isSubmitting}
                value={formData.description} 
                onChange={e => setFormData({...formData, description: e.target.value})} 
                className="w-full border border-stone-200 p-4 h-32 outline-none text-sm font-medium resize-none focus:border-[#d4a373] transition-colors disabled:opacity-50" 
                placeholder="Describe the grain patterns, the finish, and the craftsmanship..." 
              />
            </div>
          </div>

          {/* Right Column: Media & Preview */}
          <div className="space-y-6">
            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase text-stone-400 tracking-widest">Image URL</label>
              <input 
                type="url" 
                required 
                disabled={isSubmitting}
                value={formData.image} 
                onChange={e => setFormData({...formData, image: e.target.value})} 
                className="w-full border-b border-stone-200 py-3 outline-none text-sm font-bold italic focus:border-[#d4a373] transition-colors disabled:opacity-50" 
                placeholder="https://images.unsplash.com/photo-..." 
              />
            </div>

            <div className="bg-stone-50 rounded-sm border-2 border-dashed border-stone-200 aspect-video flex flex-col items-center justify-center relative overflow-hidden">
              {formData.image ? (
                <img src={formData.image} className="w-full h-full object-cover" alt="Product Preview" />
              ) : (
                <div className="text-center">
                  <ImageIcon size={32} className="text-stone-300 mx-auto mb-2" />
                  <p className="text-[10px] font-black text-stone-400 uppercase">Image Preview Area</p>
                </div>
              )}
            </div>
            
            <div className="bg-stone-50 p-4 rounded-sm flex items-start gap-3 border border-stone-100">
              <AlertCircle className="text-[#d4a373] shrink-0" size={18} />
              <p className="text-[10px] text-stone-500 leading-relaxed font-bold italic">
                Pro-Tip: Use natural lighting for your wood product photos to highlight the authentic grain and texture.
              </p>
            </div>

            <button 
              type="submit" 
              disabled={isSubmitting || isSuccess}
              className={`w-full py-4 rounded-sm font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2 shadow-lg 
                ${isSuccess 
                  ? 'bg-green-600 text-white cursor-default' 
                  : 'bg-[#2d241e] text-white hover:bg-[#d4a373] hover:text-[#2d241e] active:scale-[0.98]'
                } 
                ${isSubmitting ? 'opacity-80 cursor-wait' : ''}`}
            >
              {isSubmitting ? (
                <>
                  <Loader2 size={18} className="animate-spin" /> Publishing Piece...
                </>
              ) : isSuccess ? (
                <>
                  <CheckCircle2 size={18} /> Masterpiece Added!
                </>
              ) : (
                <>
                  <PlusCircle size={18} /> Submit Listing to Store
                </>
              )}
            </button>
            
            {isSuccess && (
              <p className="text-center text-[10px] font-black text-green-700 uppercase tracking-tighter animate-bounce">
                Refreshing inventory...
              </p>
            )}
          </div>
        </div>
      </form>
    </div>
  );
};
