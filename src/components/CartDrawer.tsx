import React, { useState } from 'react';
import { X, Trash2, Plus, Minus, FileText, ShoppingBag, ArrowRight } from 'lucide-react';
import { CartItem } from '../types';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  onUpdateQuantity: (itemId: string, delta: number) => void;
  onRemoveItem: (itemId: string) => void;
  onUpdateNote: (itemId: string, note: string) => void;
  onCheckout: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  cartItems,
  onUpdateQuantity,
  onRemoveItem,
  onUpdateNote,
  onCheckout,
}) => {
  const [activeNoteId, setActiveNoteId] = useState<string | null>(null);

  if (!isOpen) return null;

  const subtotal = cartItems.reduce((acc, item) => acc + item.selectedOption.price * item.quantity, 0);
  const tax = Math.round(subtotal * 0.05); // 5% GST
  const deliveryFee = subtotal > 500 ? 0 : 40; // Free delivery over ₹500
  const total = subtotal + tax + deliveryFee;

  return (
    <div id="cart-drawer-overlay" className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-[#4A2C2A]/45 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
        <div id="cart-drawer-content" className="w-screen max-w-md bg-white shadow-2xl flex flex-col h-full border-l border-[#F1E4D8] animate-slideOver">
          {/* Header */}
          <div className="px-6 py-5 border-b border-[#F1E4D8] flex items-center justify-between bg-[#FEF9F3]">
            <div className="flex items-center gap-2">
              <ShoppingBag className="h-6 w-6 text-[#D97706]" />
              <h2 className="text-lg font-serif font-bold text-[#4A2C2A]">
                Your Shopping Cart
              </h2>
              <span className="bg-[#4A2C2A] text-[#FEF9F3] text-xs font-bold px-2 py-0.5 rounded-full">
                {cartItems.length}
              </span>
            </div>
            <button
              id="close-cart-btn"
              onClick={onClose}
              className="p-1.5 rounded-full text-[#4A2C2A] hover:bg-[#FEF9F3] transition-colors cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Cart Items List */}
          <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
            {cartItems.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center py-12">
                <div className="h-24 w-24 rounded-full bg-[#FEF9F3] flex items-center justify-center mb-4">
                  <ShoppingBag className="h-12 w-12 text-[#8B5E58]/40" />
                </div>
                <h3 className="font-serif font-bold text-[#4A2C2A] text-lg">
                  Your cart is empty
                </h3>
                <p className="text-sm text-[#8B5E58] mt-2 max-w-xs">
                  Explore our delicious menu to add freshly prepared sweets, cakes, and combos!
                </p>
                <button
                  id="cart-empty-shop-btn"
                  onClick={onClose}
                  className="mt-6 px-6 py-2.5 rounded-full bg-[#4A2C2A] text-[#FEF9F3] text-sm font-semibold hover:bg-[#4A2C2A]/90 transition-all shadow-md shadow-[#4A2C2A]/20 cursor-pointer"
                >
                  Shop Now
                </button>
              </div>
            ) : (
              cartItems.map((item) => (
                <div
                  key={item.id}
                  id={`cart-item-${item.id}`}
                  className="flex flex-col p-4 bg-[#FEF9F3]/40 rounded-2xl border border-[#F1E4D8] shadow-sm animate-fadeIn"
                >
                  <div className="flex items-start gap-4">
                    {/* Item Image */}
                    <img
                      src={item.product.image}
                      alt={item.product.name}
                      referrerPolicy="no-referrer"
                      className="w-16 h-16 rounded-xl object-cover border border-[#F1E4D8]"
                    />

                    {/* Item Details */}
                    <div className="flex-grow min-w-0">
                      <h4 className="font-sans font-bold text-sm text-[#4A2C2A] truncate">
                        {item.product.name}
                      </h4>
                      <p className="text-[11px] text-[#8B5E58] font-semibold">
                        ({item.selectedOption.label})
                      </p>
                      <span className="text-sm font-black text-[#4A2C2A] block mt-1">
                        ₹{item.selectedOption.price * item.quantity}
                      </span>
                    </div>

                    {/* Remove Action */}
                    <button
                      id={`remove-${item.id}`}
                      onClick={() => onRemoveItem(item.id)}
                      className="p-1 rounded-full hover:bg-rose-50 text-rose-500 transition-colors cursor-pointer"
                      title="Remove"
                    >
                      <Trash2 className="h-4.5 w-4.5" />
                    </button>
                  </div>

                  {/* Quantity & Customization Message section */}
                  <div className="mt-4 pt-3 border-t border-[#F1E4D8] flex items-center justify-between">
                    {/* Quantity controls */}
                    <div className="flex items-center bg-white rounded-full border border-[#F1E4D8] p-0.5">
                      <button
                        id={`cart-dec-${item.id}`}
                        onClick={() => onUpdateQuantity(item.id, -1)}
                        className="p-1 rounded-full text-[#4A2C2A] hover:bg-amber-100 transition-colors cursor-pointer"
                        disabled={item.quantity <= 1}
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="px-3 text-xs font-sans font-bold text-[#4A2C2A]">
                        {item.quantity}
                      </span>
                      <button
                        id={`cart-inc-${item.id}`}
                        onClick={() => onUpdateQuantity(item.id, 1)}
                        className="p-1 rounded-full text-[#4A2C2A] hover:bg-amber-100 transition-colors cursor-pointer"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>

                    {/* Custom Note Toggle */}
                    <button
                      id={`note-toggle-${item.id}`}
                      onClick={() => setActiveNoteId(activeNoteId === item.id ? null : item.id)}
                      className={`text-[11px] font-semibold flex items-center gap-1 py-1 px-2.5 rounded-full transition-colors cursor-pointer ${
                        item.customNote
                          ? 'bg-[#FEF9F3] text-[#D97706] border border-[#D97706]'
                          : 'text-[#4A2C2A] hover:bg-[#FEF9F3] border border-[#F1E4D8]'
                      }`}
                    >
                      <FileText className="h-3.5 w-3.5 animate-pulse" />
                      <span>
                        {item.product.category === 'cakes'
                          ? 'Add text on cake'
                          : 'Special Note'}
                      </span>
                    </button>
                  </div>

                  {/* Custom Note Input Panel */}
                  {activeNoteId === item.id && (
                    <div className="mt-3 animate-fadeIn">
                      <textarea
                        id={`note-input-${item.id}`}
                        value={item.customNote || ''}
                        onChange={(e) => onUpdateNote(item.id, e.target.value)}
                        placeholder={
                          item.product.category === 'cakes'
                            ? 'E.g., "Happy Birthday Karthik!"'
                            : 'Any special cooking or delivery instructions...'
                        }
                        rows={2}
                        className="w-full text-xs p-2 rounded-xl border border-[#F1E4D8] bg-white placeholder-[#8B5E58]/40 focus:outline-none focus:ring-1 focus:ring-[#D97706] focus:border-[#D97706]"
                      />
                    </div>
                  )}
                </div>
              ))
            )}
          </div>

          {/* Checkout Footer Section */}
          {cartItems.length > 0 && (
            <div className="px-6 py-5 border-t border-[#F1E4D8] bg-[#FEF9F3] space-y-4">
              <div className="space-y-1.5 text-sm">
                <div className="flex justify-between text-[#4A2C2A]/90">
                  <span>Subtotal</span>
                  <span>₹{subtotal}</span>
                </div>
                <div className="flex justify-between text-[#4A2C2A]/90">
                  <span>GST (5%)</span>
                  <span>₹{tax}</span>
                </div>
                <div className="flex justify-between text-[#4A2C2A]/90">
                  <span>Delivery Charges</span>
                  <span>{deliveryFee === 0 ? <span className="text-green-600 font-semibold">FREE</span> : `₹${deliveryFee}`}</span>
                </div>
                {deliveryFee > 0 && (
                  <p className="text-[10px] text-[#8B5E58] text-right font-medium">
                    Add ₹{500 - subtotal} more for FREE delivery!
                  </p>
                )}
                <div className="h-[1px] bg-[#F1E4D8] my-2" />
                <div className="flex justify-between text-base font-bold text-[#4A2C2A]">
                  <span>Total Payable</span>
                  <span className="text-xl font-black text-[#D97706]">₹{total}</span>
                </div>
              </div>

              {/* Action Button */}
              <button
                id="cart-checkout-btn"
                onClick={onCheckout}
                className="w-full py-3.5 px-4 rounded-full bg-[#D97706] hover:bg-[#D97706]/90 active:scale-98 text-white font-semibold flex items-center justify-center gap-2 transition-all shadow-md shadow-[#D97706]/15 cursor-pointer"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="h-5 w-5" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
