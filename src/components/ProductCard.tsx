import React, { useState } from 'react';
import { Star, Plus, Minus, ShoppingCart } from 'lucide-react';
import { Product, ProductOption } from '../types';

interface ProductCardProps {
  product: Product;
  onAddToCart: (product: Product, option: ProductOption, quantity: number) => void;
  existingCartQuantity?: number;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onAddToCart,
  existingCartQuantity = 0,
}) => {
  const [selectedOption, setSelectedOption] = useState<ProductOption>(product.options[0]);
  const [quantity, setQuantity] = useState(1);

  const handleIncrement = () => {
    setQuantity((prev) => prev + 1);
  };

  const handleDecrement = () => {
    setQuantity((prev) => (prev > 1 ? prev - 1 : 1));
  };

  const handleAddClick = () => {
    onAddToCart(product, selectedOption, quantity);
    // Reset local counter back to 1 after adding
    setQuantity(1);
  };

  return (
    <div
      id={`product-card-${product.id}`}
      className="group bg-white rounded-3xl overflow-hidden border border-[#F1E4D8] shadow-sm hover:shadow-xl hover:border-amber-200 transition-all duration-300 flex flex-col h-full transform hover:-translate-y-1"
    >
      {/* Product Image Stage */}
      <div className="relative aspect-video sm:aspect-square md:aspect-video w-full overflow-hidden bg-[#FEF9F3]">
        <img
          src={product.image}
          alt={product.name}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
        />

        {/* Veg Badge & Best Seller Tag */}
        <div className="absolute top-4 left-4 flex flex-col gap-2 z-10">
          {product.isVeg && (
            <div className="bg-white/90 backdrop-blur-sm p-1.5 rounded-md flex items-center justify-center border border-green-600/30 shadow-sm" title="100% Pure Vegetarian">
              <span className="h-4 w-4 border-2 border-green-600 flex items-center justify-center p-[2px]">
                <span className="h-1.5 w-1.5 bg-green-600 rounded-full" />
              </span>
            </div>
          )}
        </div>

        {product.isBestSeller && (
          <div className="absolute top-4 right-4 bg-[#D97706] text-white text-[10px] font-bold tracking-widest px-2.5 py-1 rounded-full shadow-sm uppercase animate-pulse">
            ★ Best Seller
          </div>
        )}

        {/* Rating Overlay */}
        <div className="absolute bottom-3 left-3 bg-black/60 backdrop-blur-md px-2.5 py-1 rounded-full text-white text-xs font-semibold flex items-center gap-1">
          <Star className="h-3 w-3 text-[#D97706] fill-[#D97706]" />
          <span>{product.rating}</span>
          <span className="text-white/60 font-light">({product.reviewsCount})</span>
        </div>
      </div>

      {/* Content Body */}
      <div className="p-5 flex flex-col flex-grow">
        {/* Title */}
        <div className="mb-2">
          <h3 className="font-serif font-bold text-lg text-[#4A2C2A] group-hover:text-[#D97706] transition-colors line-clamp-1">
            {product.name}
          </h3>
        </div>

        {/* Description */}
        <p className="text-sm text-[#4A2C2A]/80 line-clamp-2 mb-4 leading-relaxed h-10 flex-grow font-sans font-light">
          {product.description}
        </p>

        {/* Weight / Size Selection */}
        <div className="mb-4">
          <p className="text-[11px] font-bold text-[#8B5E58] uppercase tracking-wider mb-2">
            Select Weight / Quantity
          </p>
          <div className="flex flex-wrap gap-1.5">
            {product.options.map((opt) => {
              const isSelected = selectedOption.label === opt.label;
              return (
                <button
                  key={opt.label}
                  id={`opt-${product.id}-${opt.label.replace(/\s+/g, '-')}`}
                  type="button"
                  onClick={() => setSelectedOption(opt)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#FEF9F3] border-[#D97706] text-[#4A2C2A] font-semibold'
                      : 'bg-white border-[#F1E4D8] text-[#8B5E58] hover:bg-[#FEF9F3]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Price & Quantity Controls */}
        <div className="mt-auto pt-4 border-t border-[#F1E4D8] flex items-center justify-between">
          <div>
            <span className="text-xs text-[#8B5E58] block">
              Price
            </span>
            <span className="text-xl font-black text-[#4A2C2A]">
              ₹{selectedOption.price}
            </span>
          </div>

          {/* Action Row */}
          <div className="flex items-center space-x-2">
            {/* Quantity Controls */}
            <div className="flex items-center bg-[#FEF9F3] rounded-full border border-[#F1E4D8] p-0.5">
              <button
                id={`qty-dec-${product.id}`}
                type="button"
                onClick={handleDecrement}
                className="p-1 rounded-full text-[#4A2C2A] hover:bg-amber-100 transition-colors cursor-pointer"
                disabled={quantity <= 1}
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="px-2.5 text-sm font-sans font-bold text-[#4A2C2A]">
                {quantity}
              </span>
              <button
                id={`qty-inc-${product.id}`}
                type="button"
                onClick={handleIncrement}
                className="p-1 rounded-full text-[#4A2C2A] hover:bg-amber-100 transition-colors cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Add to Cart button */}
            <button
              id={`add-btn-${product.id}`}
              type="button"
              onClick={handleAddClick}
              className="p-2.5 sm:px-4 sm:py-2.5 rounded-full bg-[#D97706] hover:bg-[#D97706]/90 active:scale-95 text-white font-medium text-xs flex items-center gap-1.5 transition-all shadow-md shadow-[#D97706]/10 cursor-pointer"
              title="Add to Cart"
            >
              <ShoppingCart className="h-4 w-4" />
              <span className="hidden sm:inline">Add</span>
            </button>
          </div>
        </div>

        {/* Existing Quantity Indicator */}
        {existingCartQuantity > 0 && (
          <div className="mt-2 text-[10px] text-green-700 bg-green-50 rounded-md py-1 px-2 font-medium border border-green-200/50 flex items-center justify-center gap-1 animate-fadeIn">
            ✓ {existingCartQuantity} already in cart
          </div>
        )}
      </div>
    </div>
  );
};
