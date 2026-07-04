import React from 'react';
import { ShoppingBag, Search, ClipboardList, Sparkles } from 'lucide-react';
import { Category } from '../types';

const logoSrc = '/srm-new-logo.svg';

interface HeaderProps {
  currentCategory: Category;
  setCategory: (category: Category) => void;
  cartCount: number;
  onCartClick: () => void;
  onOrdersClick: () => void;
  hasActiveOrders: boolean;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentCategory,
  setCategory,
  cartCount,
  onCartClick,
  onOrdersClick,
  hasActiveOrders,
  searchQuery,
  setSearchQuery,
}) => {
  const categories: { value: Category; labelEn: string }[] = [
    { value: 'all', labelEn: 'All Items' },
    { value: 'sweets', labelEn: 'Traditional Sweets' },
    { value: 'cakes', labelEn: 'Celebration Cakes' },
    { value: 'combos', labelEn: 'Festive Combos' },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md shadow-sm border-b border-[#F1E4D8]">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        {/* Top brand bar */}
        <div className="flex items-center justify-between gap-2 sm:gap-4 py-3 sm:py-4">
          {/* Logo / Brand Name */}
          <div className="flex items-center gap-2 sm:gap-3 cursor-pointer min-w-0" onClick={() => setCategory('all')}>
            <div className="h-11 w-11 sm:h-12 sm:w-12 rounded-full bg-[#4A2C2A] p-1 shadow-md shadow-[#4A2C2A]/10 border border-[#F1E4D8] shrink-0">
              <img src={logoSrc} alt="SRM logo" className="h-full w-full rounded-full object-cover" />
            </div>
            <div className="min-w-0">
              <h1 className="font-serif font-bold text-base sm:text-xl text-[#4A2C2A] tracking-tight flex items-center gap-1.5 truncate">
                SRM Sweets & Cakes
                <Sparkles className="h-4 w-4 text-[#D97706] animate-pulse hidden sm:inline" />
              </h1>
              <p className="text-[10px] sm:text-xs text-[#D97706] font-medium tracking-wide truncate">
                Pure Ingredients, Pure Happiness
              </p>
            </div>
          </div>

          {/* Search Bar - Desktop */}
          <div className="hidden md:flex items-center flex-1 max-w-md mx-4 lg:mx-8 relative">
            <input
              id="desktop-search"
              type="text"
              placeholder="Search delicious sweets, cakes, combos..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-full bg-[#FEF9F3] border border-[#F1E4D8] text-[#4A2C2A] placeholder-[#8B5E58]/50 focus:outline-none focus:ring-2 focus:ring-[#D97706] transition-all text-sm"
            />
            <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-[#8B5E58]" />
          </div>

          {/* Action Controls */}
          <div className="flex items-center gap-1.5 sm:gap-3">
            {/* Orders Tracking Shortcut */}
            <button
              id="orders-tracking-btn"
              onClick={onOrdersClick}
              className={`relative p-2 rounded-full hover:bg-[#FEF9F3] transition-colors text-[#4A2C2A] cursor-pointer ${
                hasActiveOrders ? 'text-[#D97706] bg-amber-50' : 'text-[#4A2C2A]'
              }`}
              title="Track Orders"
            >
              <ClipboardList className="h-4.5 w-4.5 sm:h-5 sm:w-5" />
              {hasActiveOrders && (
                <span className="absolute top-1.5 right-1.5 h-3 w-3 bg-rose-500 rounded-full border-2 border-white animate-bounce" />
              )}
            </button>

            {/* Shopping Bag / Cart Button */}
            <button
              id="cart-btn"
              onClick={onCartClick}
              className="relative p-2 rounded-full bg-[#D97706] hover:bg-[#D97706]/90 text-white shadow-md shadow-[#D97706]/15 transition-all hover:scale-105 active:scale-95 cursor-pointer"
              title="Cart"
            >
              <ShoppingBag className="h-4.5 w-4.5 sm:h-5 sm:w-5" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-[#4A2C2A] text-white font-sans font-bold text-[10px] sm:text-xs h-5 w-5 rounded-full border-2 border-[#D97706] flex items-center justify-center animate-scaleIn">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Search Bar - Mobile only */}
        <div className="md:hidden pb-3 pt-0.5 relative">
          <input
            id="mobile-search"
            type="text"
            placeholder="Search delicious eats..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-full bg-[#FEF9F3] border border-[#F1E4D8] text-[#4A2C2A] placeholder-[#8B5E58]/50 focus:outline-none focus:ring-2 focus:ring-[#D97706] text-sm"
          />
          <Search className="absolute left-3.5 top-3.5 h-4 w-4 text-[#8B5E58]" />
        </div>

        {/* Categories Tab Bar */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-2.5 -mx-3 px-3 sm:mx-0 sm:px-0 scroll-smooth border-t border-[#F1E4D8]/50">
          {categories.map((cat) => {
            const isActive = currentCategory === cat.value;
            return (
              <button
                key={cat.value}
                id={`cat-${cat.value}`}
                onClick={() => setCategory(cat.value)}
                className={`flex-shrink-0 px-4 sm:px-5 py-2 rounded-full text-xs sm:text-sm font-medium transition-all duration-200 cursor-pointer ${
                  isActive
                    ? 'bg-[#4A2C2A] text-[#FEF9F3] shadow-sm shadow-amber-950/20 scale-[1.02]'
                    : 'bg-white text-[#4A2C2A] hover:bg-[#FEF9F3] hover:text-[#4A2C2A] border border-[#F1E4D8]'
                }`}
              >
                {cat.labelEn}
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
};
