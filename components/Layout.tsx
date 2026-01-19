
import React, { useState } from 'react';
import { ShoppingCart, User, History, Home, TreePine, LayoutDashboard, Heart, Search, Menu, X } from 'lucide-react';
import { AppView } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  activeView: AppView;
  onViewChange: (view: AppView) => void;
  cartCount: number;
  onSearch: (term: string) => void;
}

export const Layout: React.FC<LayoutProps> = ({ children, activeView, onViewChange, cartCount, onSearch }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(searchTerm);
    onViewChange(AppView.STORE);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f1f3f6]">
      {/* Top Header */}
      <header className="sticky top-0 z-50 bg-[#2d241e] text-white">
        <div className="max-w-[1440px] mx-auto px-4 lg:px-8 py-3 flex items-center gap-4 lg:gap-8">
          {/* Logo */}
          <div 
            className="flex items-center gap-2 cursor-pointer shrink-0"
            onClick={() => onViewChange(AppView.STORE)}
          >
            <TreePine className="text-[#d4a373]" size={32} />
            <h1 className="hidden md:block text-xl font-black tracking-tighter italic">
              TIMBER<span className="text-[#d4a373]">SOUL</span>
            </h1>
          </div>

          {/* Search Bar */}
          <form 
            onSubmit={handleSearchSubmit}
            className="flex-grow flex items-center max-w-2xl bg-white rounded overflow-hidden"
          >
            <input 
              type="text" 
              placeholder="Search for furniture, decor, wood types..." 
              className="w-full px-4 py-2 text-stone-800 outline-none text-sm"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <button type="submit" className="bg-[#d4a373] p-2 hover:bg-[#c49262] transition-colors">
              <Search size={20} className="text-[#2d241e]" />
            </button>
          </form>

          {/* Nav Icons */}
          <nav className="flex items-center gap-4 lg:gap-8 shrink-0">
            <button 
              onClick={() => onViewChange(AppView.PROFILE)}
              className="hidden lg:flex flex-col items-center gap-0.5 hover:text-[#d4a373]"
            >
              <User size={20} />
              <span className="text-[10px] font-bold">Profile</span>
            </button>
            <button 
              onClick={() => onViewChange(AppView.WISHLIST)}
              className="hidden lg:flex flex-col items-center gap-0.5 hover:text-[#d4a373]"
            >
              <Heart size={20} />
              <span className="text-[10px] font-bold">Wishlist</span>
            </button>
            <button 
              onClick={() => onViewChange(AppView.CART)}
              className="relative flex flex-col items-center gap-0.5 hover:text-[#d4a373]"
            >
              <ShoppingCart size={20} />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-2 bg-[#d4a373] text-[#2d241e] text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-black ring-2 ring-[#2d241e]">
                  {cartCount}
                </span>
              )}
              <span className="text-[10px] font-bold">Cart</span>
            </button>
            <button className="lg:hidden" onClick={() => setIsMenuOpen(!isMenuOpen)}>
              {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </nav>
        </div>

        {/* Secondary Nav */}
        <div className="bg-[#3e342e] hidden lg:block">
          <div className="max-w-[1440px] mx-auto px-8 py-2 flex items-center gap-6 text-xs font-medium">
            <button onClick={() => onViewChange(AppView.STORE)} className="hover:underline">All Products</button>
            <button onClick={() => onViewChange(AppView.SELLER)} className="hover:underline text-[#d4a373] font-bold">Become a Seller</button>
            <button onClick={() => onViewChange(AppView.ORDERS)} className="hover:underline">My Orders</button>
            <span className="text-stone-500">|</span>
            <span className="text-stone-300">Today's Deals</span>
            <span className="text-stone-300">Sustainable Wood</span>
            <span className="text-stone-300">Customer Service</span>
          </div>
        </div>
      </header>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="lg:hidden bg-white border-b border-stone-200 p-4 space-y-4 shadow-xl z-40 fixed top-[56px] w-full">
          <button onClick={() => { onViewChange(AppView.STORE); setIsMenuOpen(false); }} className="block w-full text-left font-bold p-2">Store Home</button>
          <button onClick={() => { onViewChange(AppView.WISHLIST); setIsMenuOpen(false); }} className="block w-full text-left font-bold p-2">Wishlist</button>
          <button onClick={() => { onViewChange(AppView.ORDERS); setIsMenuOpen(false); }} className="block w-full text-left font-bold p-2">My Orders</button>
          <button onClick={() => { onViewChange(AppView.SELLER); setIsMenuOpen(false); }} className="block w-full text-left font-bold p-2 text-[#8b5e3c]">Seller Dashboard</button>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-grow max-w-[1440px] mx-auto w-full">
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-[#2d241e] text-[#faf7f2] py-16 px-8 mt-12">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-12">
          <div>
            <div className="flex items-center gap-2 mb-6">
              <TreePine className="text-[#d4a373]" size={24} />
              <h2 className="text-xl font-black italic">TIMBERSOUL</h2>
            </div>
            <p className="text-stone-400 text-sm leading-relaxed">
              India's largest marketplace for premium, sustainable wood products. Handcrafted by artisans, delivered to your soul.
            </p>
          </div>
          <div>
            <h3 className="text-sm font-black uppercase tracking-widest text-stone-300 mb-6">About</h3>
            <ul className="space-y-3 text-sm text-stone-400">
              <li className="hover:text-white cursor-pointer">Sourcing Policy</li>
              <li className="hover:text-white cursor-pointer">Artisan Stories</li>
              <li className="hover:text-white cursor-pointer">Timber Assured</li>
              <li className="hover:text-white cursor-pointer">Corporate Orders</li>
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-black uppercase tracking-widest text-stone-300 mb-6">Support</h3>
            <ul className="space-y-3 text-sm text-stone-400">
              <li className="hover:text-white cursor-pointer">Track Order</li>
              <li className="hover:text-white cursor-pointer">Returns Policy</li>
              <li className="hover:text-white cursor-pointer">Shipping Rates</li>
              <li className="hover:text-white cursor-pointer">Contact Us</li>
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-black uppercase tracking-widest text-stone-300 mb-6">Registered Office</h3>
            <p className="text-sm text-stone-400 leading-relaxed">
              Timber Soul Internet Private Limited,<br />
              Buildings Alyssa, Begonia & Clover Embassy Tech Village,<br />
              Outer Ring Road, Bengaluru, 560103, Karnataka, India
            </p>
          </div>
        </div>
        <div className="max-w-7xl mx-auto mt-16 pt-8 border-t border-stone-800 text-center text-xs text-stone-500">
          © {new Date().getFullYear()} TimberSoul.com. All rights reserved.
        </div>
      </footer>
    </div>
  );
};
