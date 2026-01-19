
import React, { useState, useEffect, useMemo } from 'react';
import { Layout } from './components/Layout';
import { ProductCard } from './components/ProductCard';
import { AIWizard } from './components/AIWizard';
import { SellerForm } from './components/SellerForm';
import { ProductDetail } from './components/ProductDetail';
import { ArtisanLive } from './components/ArtisanLive';
import { SellerOrders } from './components/SellerOrders';
import { AppView, Product, CartItem, UserProfile, Order, Category } from './types';
import { MOCK_PRODUCTS, CATEGORIES, WOOD_TYPES } from './constants';
import { 
  ShoppingBag, Trash2, ArrowLeft, CheckCircle, Package, CreditCard, 
  Loader2, User, PlusCircle, Trash, SlidersHorizontal, ChevronRight, 
  Star, Heart, LayoutDashboard, BarChart3, Box, IndianRupee, Image as ImageIcon,
  AlertCircle, Edit3, Save, XCircle, Camera, MapPin, Mail, Calendar,
  Truck, ShieldCheck, Video, Sparkles, ShoppingCart, List
} from 'lucide-react';

const App: React.FC = () => {
  const [view, setView] = useState<AppView>(AppView.STORE);
  const [sellerSubView, setSellerSubView] = useState<'Inventory' | 'Orders'>('Inventory');
  const [category, setCategory] = useState<Category>('All');
  const [products, setProducts] = useState<Product[]>(MOCK_PRODUCTS);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 100000]);
  const [selectedWoodTypes, setSelectedWoodTypes] = useState<string[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [successMessage, setSuccessMessage] = useState({ title: '', sub: '' });
  
  // Profile State
  const [profile, setProfile] = useState<UserProfile & { avatar?: string }>({
    name: 'Shreya Sharma',
    email: 'shreya.sharma@example.com',
    address: 'Apartment 402, Green Valley Towers, Sector 45, Gurgaon, Haryana - 122003',
    location: 'Home',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=200'
  });
  
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [tempProfile, setTempProfile] = useState(profile);

  const [orders, setOrders] = useState<Order[]>([]);
  
  // Mock Seller Orders
  const [sellerOrders, setSellerOrders] = useState<Order[]>([
    {
      id: 'TS-88492',
      customerName: 'Vikram Mehta',
      shippingAddress: '7A, Lodhi Road, New Delhi',
      items: [{ ...MOCK_PRODUCTS[0], quantity: 1 }],
      total: 45000,
      discount: 10000,
      date: '2024-03-24',
      status: 'Processing'
    },
    {
      id: 'TS-90211',
      customerName: 'Anjali Gupta',
      shippingAddress: 'B-102, Hiranandani, Mumbai',
      items: [{ ...MOCK_PRODUCTS[1], quantity: 2 }],
      total: 6400,
      discount: 1600,
      date: '2024-03-22',
      status: 'Shipped'
    },
    {
      id: 'TS-77631',
      customerName: 'Rahul Dravid',
      shippingAddress: 'Indiranagar, Bangalore',
      items: [{ ...MOCK_PRODUCTS[2], quantity: 1 }],
      total: 12500,
      discount: 0,
      date: '2024-03-20',
      status: 'Delivered'
    }
  ]);

  const [isProcessing, setIsProcessing] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      const matchesCategory = category === 'All' || p.category === category;
      const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                           p.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           p.woodType.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesPrice = p.price >= priceRange[0] && p.price <= priceRange[1];
      const matchesWood = selectedWoodTypes.length === 0 || selectedWoodTypes.includes(p.woodType);
      
      return matchesCategory && matchesSearch && matchesPrice && matchesWood;
    });
  }, [category, products, searchTerm, priceRange, selectedWoodTypes]);

  const total = useMemo(() => cart.reduce((acc, item) => acc + (item.price * item.quantity), 0), [cart]);

  const triggerSuccess = (title: string, sub: string) => {
    setSuccessMessage({ title, sub });
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 3000);
  };

  const toggleWishlist = (product: Product) => {
    setWishlist(prev => prev.includes(product.id) ? prev.filter(id => id !== product.id) : [...prev, product.id]);
  };

  const addToCart = (product: Product) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...prev, { ...product, quantity: 1 }];
    });
    triggerSuccess("Added to Cart", "The masterpiece has been added to your collection.");
  };

  const removeFromCart = (id: string) => setCart(prev => prev.filter(item => item.id !== id));
  
  const updateQuantity = (id: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.id === id) return { ...item, quantity: Math.max(1, item.quantity + delta) };
      return item;
    }));
  };

  const handlePlaceOrder = (directItems?: CartItem[]) => {
    const itemsToOrder = directItems || cart;
    if (itemsToOrder.length === 0) return;
    
    setIsProcessing(true);
    setTimeout(() => {
      const orderTotal = itemsToOrder.reduce((acc, item) => acc + (item.price * item.quantity), 0);
      const orderSavings = itemsToOrder.reduce((acc, item) => acc + ((item.originalPrice || item.price) - item.price) * item.quantity, 0);

      const newOrder: Order = {
        id: `TS-${Math.floor(Math.random() * 100000)}`,
        customerName: profile.name,
        shippingAddress: profile.address,
        items: [...itemsToOrder],
        total: orderTotal,
        discount: orderSavings,
        date: new Date().toLocaleDateString(),
        status: 'Processing'
      };
      setOrders(prev => [newOrder, ...prev]);
      if (!directItems) setCart([]);
      setIsProcessing(false);
      triggerSuccess("Order Confirmed", "Your artisan wood products are being prepared.");
      setView(AppView.ORDERS);
      setSelectedProduct(null);
    }, 1500);
  };

  const handleUpdateOrderStatus = (orderId: string, newStatus: Order['status']) => {
    setSellerOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
    triggerSuccess("Status Updated", `Order ${orderId} is now ${newStatus}.`);
  };

  const handleBuyNow = (product: Product) => {
    const directItem: CartItem = { ...product, quantity: 1 };
    handlePlaceOrder([directItem]);
  };

  const handleAddProduct = (newProduct: Product) => {
    setProducts(prev => [newProduct, ...prev]);
    triggerSuccess("Product Published", "Your masterpiece is now live in the storefront.");
  };

  const handleDeleteProduct = (product: Product) => {
    if (window.confirm(`Are you sure you want to permanently delete "${product.name}"? This action will remove it from the store forever.`)) {
      setProducts(prev => prev.filter(p => p.id !== product.id));
      triggerSuccess("Product Deleted", "The listing has been removed from the inventory.");
    }
  };

  const handleUpdateProfile = () => {
    setProfile(tempProfile);
    setIsEditingProfile(false);
    triggerSuccess("Profile Updated", "Your artisan identity has been saved.");
  };

  const openProductDetail = (product: Product) => {
    setSelectedProduct(product);
    setView(AppView.PRODUCT_DETAIL);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderProfile = () => {
    return (
      <div className="max-w-3xl mx-auto py-12 px-4 animate-in fade-in slide-in-from-bottom-6 duration-500">
        <div className="bg-white border border-stone-200 rounded-sm shadow-xl overflow-hidden">
          {/* Header Backdrop */}
          <div className="h-32 bg-[#2d241e] relative overflow-hidden">
            <div className="absolute inset-0 opacity-20 pointer-events-none" style={{ backgroundImage: 'radial-gradient(#d4a373 0.5px, transparent 0.5px)', backgroundSize: '20px 20px' }}></div>
            <div className="absolute -bottom-1 w-full h-8 bg-gradient-to-t from-white to-transparent"></div>
          </div>

          <div className="px-8 pb-12 relative">
            {/* Avatar Section */}
            <div className="flex flex-col md:flex-row items-end gap-6 -mt-16 mb-10">
              <div className="relative group">
                <div className="w-32 h-32 rounded-full border-4 border-white shadow-lg overflow-hidden bg-stone-100">
                  <img src={isEditingProfile ? tempProfile.avatar : profile.avatar} className="w-full h-full object-cover" alt="Profile" />
                </div>
                {isEditingProfile && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/40 rounded-full opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                    <Camera className="text-white" size={24} />
                  </div>
                )}
              </div>
              <div className="flex-grow text-center md:text-left">
                {!isEditingProfile ? (
                  <>
                    <h2 className="text-3xl font-black italic tracking-tighter text-[#2d241e] mb-1">{profile.name}</h2>
                    <p className="text-stone-400 text-xs font-bold uppercase tracking-widest flex items-center justify-center md:justify-start gap-2">
                      <Mail size={12} /> {profile.email}
                    </p>
                  </>
                ) : (
                  <div className="space-y-2 w-full max-w-sm">
                    <input 
                      type="text" 
                      value={tempProfile.name} 
                      onChange={e => setTempProfile({...tempProfile, name: e.target.value})}
                      className="text-2xl font-black italic border-b-2 border-[#d4a373] outline-none w-full bg-transparent py-1"
                      placeholder="Artisan Name"
                    />
                    <input 
                      type="email" 
                      value={tempProfile.email} 
                      onChange={e => setTempProfile({...tempProfile, email: e.target.value})}
                      className="text-xs font-bold text-stone-500 border-b border-stone-200 outline-none w-full bg-transparent py-1"
                      placeholder="Email Address"
                    />
                  </div>
                )}
              </div>
              <div className="shrink-0 pb-2">
                {!isEditingProfile ? (
                  <button 
                    onClick={() => { setTempProfile(profile); setIsEditingProfile(true); }}
                    className="flex items-center gap-2 px-6 py-2.5 bg-stone-50 border border-stone-200 rounded-sm font-black text-[10px] uppercase tracking-widest hover:bg-stone-100 transition-colors"
                  >
                    <Edit3 size={14} /> Edit Identity
                  </button>
                ) : (
                  <div className="flex gap-2">
                    <button 
                      onClick={() => setIsEditingProfile(false)}
                      className="flex items-center gap-2 px-4 py-2.5 text-stone-400 hover:text-red-500 font-black text-[10px] uppercase tracking-widest transition-colors"
                    >
                      <XCircle size={14} /> Cancel
                    </button>
                    <button 
                      onClick={handleUpdateProfile}
                      className="flex items-center gap-2 px-6 py-2.5 bg-[#2d241e] text-white rounded-sm font-black text-[10px] uppercase tracking-widest hover:bg-[#d4a373] hover:text-[#2d241e] transition-all shadow-lg"
                    >
                      <Save size={14} /> Save Changes
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-12 border-t border-stone-100 pt-10">
              {/* Personal Details */}
              <div className="space-y-8">
                <div>
                  <h3 className="text-[10px] font-black uppercase text-stone-400 tracking-[0.2em] mb-6 flex items-center gap-2">
                    <User size={14} /> Artisan Information
                  </h3>
                  
                  <div className="space-y-6">
                    <div className="flex gap-4">
                      <div className="w-10 h-10 rounded bg-stone-50 flex items-center justify-center text-stone-400 shrink-0">
                        <MapPin size={18} />
                      </div>
                      <div className="flex-grow">
                        <p className="text-[10px] font-black uppercase text-stone-300 tracking-wider mb-1">Primary Workspace</p>
                        {isEditingProfile ? (
                          <input 
                            type="text" 
                            value={tempProfile.location} 
                            onChange={e => setTempProfile({...tempProfile, location: e.target.value})}
                            className="text-sm font-bold text-stone-800 outline-none border-b border-stone-100 focus:border-[#d4a373] w-full"
                          />
                        ) : (
                          <p className="text-sm font-bold text-stone-800">{profile.location}</p>
                        )}
                      </div>
                    </div>

                    <div className="flex gap-4">
                      <div className="w-10 h-10 rounded bg-stone-50 flex items-center justify-center text-stone-400 shrink-0">
                        <Calendar size={18} />
                      </div>
                      <div className="flex-grow">
                        <p className="text-[10px] font-black uppercase text-stone-300 tracking-wider mb-1">Guild Member Since</p>
                        <p className="text-sm font-bold text-stone-800">October 2023</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Shipping & Narrative */}
              <div className="space-y-8">
                <div>
                  <h3 className="text-[10px] font-black uppercase text-stone-400 tracking-[0.2em] mb-6 flex items-center gap-2">
                    <Truck size={14} /> Shipping Narrative
                  </h3>
                  <div className="bg-stone-50 p-6 rounded-sm border border-stone-100 italic">
                    <p className="text-[10px] font-black uppercase text-stone-300 tracking-wider mb-2">Default Address</p>
                    {isEditingProfile ? (
                      <textarea 
                        value={tempProfile.address} 
                        onChange={e => setTempProfile({...tempProfile, address: e.target.value})}
                        className="text-xs font-bold text-stone-700 leading-relaxed outline-none w-full bg-white border border-stone-200 p-2 min-h-[100px] resize-none"
                      />
                    ) : (
                      <p className="text-xs font-bold text-stone-700 leading-relaxed">
                        {profile.address}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderSidebar = () => (
    <aside className="w-64 shrink-0 bg-white border border-stone-200 rounded-sm hidden lg:block p-4 sticky top-28 h-fit">
      <div className="flex items-center justify-between mb-6 border-b border-stone-100 pb-2">
        <h3 className="font-black text-sm uppercase">Filters</h3>
        <SlidersHorizontal size={14} className="text-stone-400" />
      </div>

      {/* Price Filter */}
      <div className="mb-8">
        <p className="text-xs font-black uppercase text-stone-500 mb-4 tracking-widest">Price Range</p>
        <div className="space-y-3">
          {[
            { label: 'Under ₹2,000', range: [0, 2000] },
            { label: '₹2,000 - ₹10,000', range: [2000, 10000] },
            { label: '₹10,000 - ₹30,000', range: [10000, 30000] },
            { label: 'Over ₹30,000', range: [30000, 1000000] },
          ].map(r => (
            <label key={r.label} className="flex items-center gap-2 text-sm text-stone-600 cursor-pointer group">
              <input 
                type="radio" 
                name="price"
                className="accent-[#d4a373]"
                onChange={() => setPriceRange(r.range as [number, number])}
              />
              <span className="group-hover:text-[#2d241e] transition-colors">{r.label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Wood Type Filter */}
      <div className="mb-8">
        <p className="text-xs font-black uppercase text-stone-500 mb-4 tracking-widest">Wood Type</p>
        <div className="space-y-2 max-h-48 overflow-y-auto pr-2 custom-scrollbar">
          {WOOD_TYPES.map(type => (
            <label key={type} className="flex items-center gap-2 text-sm text-stone-600 cursor-pointer">
              <input 
                type="checkbox" 
                className="accent-[#d4a373]"
                checked={selectedWoodTypes.includes(type)}
                onChange={() => setSelectedWoodTypes(prev => 
                  prev.includes(type) ? prev.filter(t => t !== type) : [...prev, type]
                )}
              />
              <span>{type}</span>
            </label>
          ))}
        </div>
      </div>
    </aside>
  );

  const renderStore = () => (
    <div className="animate-in fade-in duration-500">
      {/* Hero Banner */}
      <div className="bg-[#2d241e] rounded-sm overflow-hidden mb-8 flex flex-col md:flex-row relative">
         <div className="p-8 md:p-12 flex flex-col justify-center z-10 bg-gradient-to-r from-[#2d241e] to-transparent max-w-xl">
           <span className="bg-[#d4a373] text-[#2d241e] text-[10px] font-black px-2 py-0.5 rounded-sm w-fit mb-4 text-center">SEASONAL DROP</span>
           <h2 className="text-4xl md:text-6xl font-black text-white leading-none tracking-tighter italic mb-4">
             ARTISAN WOOD <span className="text-[#d4a373]">FESTIVAL</span>
           </h2>
           <p className="text-stone-400 text-sm md:text-lg mb-8 max-w-sm italic">Up to 60% off on hand-crafted Teak and Mahogany collectibles.</p>
           <button className="bg-white text-[#2d241e] px-8 py-3 rounded-sm font-black text-sm uppercase tracking-widest hover:bg-[#d4a373] transition-colors w-fit">Explore Deals</button>
         </div>
         <img 
           src="https://images.unsplash.com/photo-1540518614846-7eded433c457?auto=format&fit=crop&q=80&w=1200" 
           className="absolute right-0 top-0 h-full w-full md:w-2/3 object-cover opacity-60 md:opacity-100" 
           alt="Banner" 
         />
      </div>

      {/* Live Consultation Banner */}
      <div className="mb-12 bg-white border-2 border-dashed border-[#d4a373] p-8 rounded-xl flex flex-col md:flex-row items-center gap-8 shadow-xl relative overflow-hidden group">
         <div className="absolute top-0 left-0 w-2 h-full bg-[#d4a373]"></div>
         <div className="shrink-0 w-24 h-24 bg-stone-50 rounded-full flex items-center justify-center text-[#d4a373] group-hover:scale-110 transition-transform">
           <Video size={48} />
         </div>
         <div className="flex-grow">
           <div className="flex items-center gap-2 mb-2">
             <span className="flex items-center gap-1 bg-red-600 text-white text-[10px] font-black px-2 py-0.5 rounded-full animate-pulse">
               <span className="w-1.5 h-1.5 bg-white rounded-full"></span> LIVE NOW
             </span>
             <h3 className="text-xl font-black italic text-[#2d241e]">Real-time Expert Consultation</h3>
           </div>
           <p className="text-stone-500 text-sm font-medium italic">Connect with Master Artisan Elias for a live video session. Get help with wood selection, restoration tips, or custom dimensions.</p>
         </div>
         <button 
           onClick={() => setView(AppView.LIVE_CONSULTATION)}
           className="shrink-0 bg-[#2d241e] text-white px-8 py-4 rounded-lg font-black uppercase tracking-widest flex items-center gap-3 hover:bg-[#d4a373] hover:text-[#2d241e] transition-all shadow-lg"
         >
           <Sparkles size={18} /> Connect Now
         </button>
      </div>

      <div className="flex gap-8">
        {renderSidebar()}

        <div className="flex-grow">
          <div className="bg-white border border-stone-200 rounded-sm p-4 mb-8 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2 overflow-x-auto pb-2 md:pb-0">
               {CATEGORIES.map(c => (
                 <button
                   key={c}
                   onClick={() => setCategory(c as Category)}
                   className={`px-4 py-1.5 rounded-sm text-xs font-bold whitespace-nowrap border ${
                     category === c ? 'bg-[#d4a373] text-[#2d241e] border-[#d4a373]' : 'bg-white text-stone-500 border-stone-200 hover:border-stone-400'
                   }`}
                 >
                   {c}
                 </button>
               ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredProducts.map(product => (
              <div key={product.id} onClick={() => openProductDetail(product)}>
                <ProductCard 
                  product={product} 
                  onAddToCart={(p) => addToCart(p)} 
                  onWishlist={(p) => toggleWishlist(p)}
                  isWishlisted={wishlist.includes(product.id)}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <Layout 
      activeView={view} 
      onViewChange={setView} 
      cartCount={cart.reduce((a, b) => a + b.quantity, 0)}
      onSearch={(term) => setSearchTerm(term)}
    >
      <div className="flex flex-col min-h-screen">
        <div className="flex-grow">
          {view === AppView.STORE && <div className="px-4 lg:px-8 py-8">{renderStore()}</div>}
          
          {view === AppView.PRODUCT_DETAIL && selectedProduct && (
            <ProductDetail 
              product={selectedProduct} 
              onAddToCart={addToCart} 
              onBuyNow={handleBuyNow}
              onWishlist={toggleWishlist}
              isWishlisted={wishlist.includes(selectedProduct.id)}
              onBack={() => setView(AppView.STORE)}
            />
          )}

          {view === AppView.LIVE_CONSULTATION && (
            <ArtisanLive onClose={() => setView(AppView.STORE)} />
          )}

          {view === AppView.CART && (
             <div className="max-w-[1200px] mx-auto animate-in fade-in duration-500 py-8 px-4 lg:px-0">
               <div className="flex flex-col lg:flex-row gap-8">
                 <div className="flex-grow space-y-4">
                   <div className="bg-white p-4 border border-stone-200 rounded-sm flex items-center justify-between">
                     <h2 className="font-black uppercase text-sm tracking-widest">Your Cart ({cart.length})</h2>
                   </div>
                   {cart.length === 0 ? (
                      <div className="bg-white p-12 text-center border">
                        <ShoppingBag size={64} className="mx-auto text-stone-200 mb-6" />
                        <button onClick={() => setView(AppView.STORE)} className="bg-[#2d241e] text-white px-8 py-3 rounded-sm font-black uppercase text-xs">Shop Now</button>
                      </div>
                   ) : (
                     cart.map(item => (
                       <div key={item.id} className="bg-white p-6 border border-stone-200 flex gap-6">
                         <img src={item.image} className="w-32 h-32 object-contain bg-stone-50" />
                         <div className="flex-grow">
                           <h3 className="font-bold">{item.name}</h3>
                           <p className="text-xl font-black">₹{item.price.toLocaleString()}</p>
                           <div className="mt-4 flex gap-4">
                             <div className="flex border rounded"><button onClick={() => updateQuantity(item.id, -1)} className="px-3">-</button><span className="px-4 py-1">{item.quantity}</span><button onClick={() => updateQuantity(item.id, 1)} className="px-3">+</button></div>
                             <button onClick={() => removeFromCart(item.id)} className="text-red-600 text-xs font-bold uppercase">Remove</button>
                           </div>
                         </div>
                       </div>
                     ))
                   )}
                 </div>
                 <div className="w-full lg:w-96">
                   <div className="bg-white p-6 border border-stone-200 sticky top-32">
                      <h3 className="font-black uppercase text-xs mb-4 border-b pb-2">Price Summary</h3>
                      <div className="flex justify-between font-black text-xl mb-6"><span>Total</span><span>₹{total.toLocaleString()}</span></div>
                      <button onClick={() => handlePlaceOrder()} disabled={isProcessing || cart.length === 0} className="w-full bg-[#d4a373] py-4 font-black uppercase tracking-widest text-[#2d241e]">
                        {isProcessing ? <Loader2 className="animate-spin mx-auto" /> : 'Confirm Order'}
                      </button>
                   </div>
                 </div>
               </div>
             </div>
          )}

          {view === AppView.WISHLIST && (
            <div className="max-w-7xl mx-auto py-8 px-4 lg:px-8 animate-in fade-in duration-500">
               <h2 className="text-3xl font-black italic mb-8 flex items-center gap-4"><Heart fill="#d4a373" className="text-[#d4a373]" /> SAVED PIECES</h2>
               <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {products.filter(p => wishlist.includes(p.id)).map(product => (
                    <div key={product.id} onClick={() => openProductDetail(product)}>
                      <ProductCard product={product} onAddToCart={addToCart} onWishlist={toggleWishlist} isWishlisted={true} />
                    </div>
                  ))}
               </div>
            </div>
          )}

          {view === AppView.SELLER && (
            <div className="max-w-[1440px] mx-auto py-8 px-4 lg:px-8 animate-in fade-in duration-500 bg-[#f8f9fa]">
              <div className="mb-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                  <h2 className="text-3xl font-black tracking-tight text-[#2d241e] italic uppercase">Seller Central</h2>
                  <p className="text-stone-500 font-medium">Empowering artisans to reach global homes.</p>
                </div>
                
                {/* Sub-view Navigation */}
                <div className="flex bg-white border border-stone-200 p-1 rounded-lg shadow-sm">
                  <button 
                    onClick={() => setSellerSubView('Inventory')}
                    className={`flex items-center gap-2 px-6 py-2 rounded-md text-[10px] font-black uppercase tracking-widest transition-all ${sellerSubView === 'Inventory' ? 'bg-[#2d241e] text-white' : 'text-stone-400 hover:text-stone-800'}`}
                  >
                    <List size={14} /> Inventory
                  </button>
                  <button 
                    onClick={() => setSellerSubView('Orders')}
                    className={`flex items-center gap-2 px-6 py-2 rounded-md text-[10px] font-black uppercase tracking-widest transition-all ${sellerSubView === 'Orders' ? 'bg-[#2d241e] text-white' : 'text-stone-400 hover:text-stone-800'}`}
                  >
                    <ShoppingCart size={14} /> Orders
                  </button>
                </div>
              </div>

              {sellerSubView === 'Inventory' ? (
                <>
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-20">
                    <div id="add-product-section" className="lg:col-span-2">
                      <SellerForm onAddProduct={handleAddProduct} />
                    </div>
                    <div className="lg:col-span-1 space-y-6">
                      <div className="bg-white border border-stone-200 p-6 rounded-sm shadow-sm">
                        <h4 className="font-black text-xs uppercase mb-4 tracking-widest flex items-center gap-2">
                          <BarChart3 size={16} /> Market Trends
                        </h4>
                        <ul className="space-y-4">
                          <li className="flex gap-3">
                            <div className="w-1.5 h-1.5 rounded-full bg-[#d4a373] mt-1.5 shrink-0" />
                            <p className="text-xs text-stone-600 font-medium leading-relaxed">Sustainable <span className="font-bold">Cherry Wood</span> decor is trending this week!</p>
                          </li>
                        </ul>
                      </div>
                    </div>
                  </div>

                  {/* Inventory Management Table */}
                  <div className="bg-white border border-stone-200 rounded-sm shadow-sm overflow-hidden mb-12">
                    <div className="p-6 bg-stone-50 border-b border-stone-200 flex justify-between items-center">
                      <h3 className="font-black italic uppercase tracking-widest text-sm">Workshop Inventory ({products.length})</h3>
                    </div>
                    
                    <div className="overflow-x-auto">
                      <table className="w-full text-left">
                        <thead>
                          <tr className="bg-stone-50/50 border-b border-stone-100">
                            <th className="px-6 py-4 text-[10px] font-black uppercase text-stone-400 tracking-widest">Masterpiece</th>
                            <th className="px-6 py-4 text-[10px] font-black uppercase text-stone-400 tracking-widest">Price</th>
                            <th className="px-6 py-4 text-[10px] font-black uppercase text-stone-400 tracking-widest">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-stone-100">
                          {products.map(p => (
                            <tr key={p.id} className="hover:bg-stone-50 transition-colors group">
                              <td className="px-6 py-4">
                                <div className="flex items-center gap-4">
                                  <img src={p.image} className="w-12 h-12 object-cover rounded shadow-sm border border-stone-100" alt="" />
                                  <div>
                                    <p className="text-sm font-bold text-[#2d241e]">{p.name}</p>
                                    <p className="text-[10px] font-bold text-stone-400 uppercase tracking-widest">{p.category} | {p.woodType}</p>
                                  </div>
                                </div>
                              </td>
                              <td className="px-6 py-4">
                                <p className="font-black text-sm text-[#2d241e]">₹{p.price.toLocaleString()}</p>
                              </td>
                              <td className="px-6 py-4">
                                <div className="flex items-center gap-4">
                                  <button className="text-[10px] font-black uppercase text-blue-600 hover:underline">Edit</button>
                                  <button 
                                    onClick={() => handleDeleteProduct(p)} 
                                    className="text-[10px] font-black uppercase text-red-600 hover:text-red-700 flex items-center gap-1 transition-colors"
                                  >
                                    <Trash2 size={14} /> Delete
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </>
              ) : (
                <SellerOrders orders={sellerOrders} onUpdateStatus={handleUpdateOrderStatus} />
              )}
            </div>
          )}
          
          {view === AppView.ORDERS && (
            <div className="max-w-4xl mx-auto py-8 px-4 lg:px-0">
               <h2 className="text-2xl font-black italic mb-8 uppercase">My Orders</h2>
               {orders.length === 0 ? <div className="bg-white border p-12 text-center">No orders found.</div> : (
                 <div className="space-y-4">
                    {orders.map(order => (
                      <div key={order.id} className="bg-white border p-6 shadow-sm">
                         <div className="flex justify-between mb-4">
                           <p className="font-bold">Order {order.id}</p>
                           <span className="text-green-700 bg-green-50 px-3 py-1 rounded-full text-xs font-bold">{order.status}</span>
                         </div>
                         <div className="space-y-2">
                            {order.items.map(item => <p key={item.id} className="text-sm font-medium">{item.name} x {item.quantity}</p>)}
                         </div>
                      </div>
                    ))}
                 </div>
               )}
            </div>
          )}

          {view === AppView.PROFILE && renderProfile()}
        </div>
      </div>

      {showSuccess && (
        <div className="fixed bottom-10 right-10 z-[100] bg-[#2d241e] border-l-8 border-[#d4a373] text-white px-8 py-4 shadow-2xl animate-in slide-in-from-right-10 flex items-center gap-4">
          <CheckCircle className="text-[#d4a373]" size={28} />
          <div>
            <p className="font-black uppercase tracking-widest text-xs mb-1 text-[#d4a373]">{successMessage.title}</p>
            <p className="text-[10px] font-bold text-stone-400 italic uppercase">{successMessage.sub}</p>
          </div>
        </div>
      )}

      <AIWizard />
    </Layout>
  );
};

export default App;
