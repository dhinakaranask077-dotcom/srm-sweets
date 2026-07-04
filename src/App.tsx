import React, { useState, useEffect, FormEvent } from 'react';
import { Header } from './components/Header';
import { ProductCard } from './components/ProductCard';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { OrderTracking } from './components/OrderTracking';
import { PRODUCTS } from './data/products';
import { CartItem, Product, ProductOption, Order, Category } from './types';
import { ShoppingBag, Star, ShieldCheck, HeartHandshake, Sparkles, MapPin, Phone, Mail, Clock, Send } from 'lucide-react';

export default function App() {
  // Load initial cart and orders from localStorage if present
  const [cart, setCart] = useState<CartItem[]>(() => {
    const saved = localStorage.getItem('srm_cart');
    return saved ? JSON.parse(saved) : [];
  });
  const [orders, setOrders] = useState<Order[]>(() => {
    const saved = localStorage.getItem('srm_orders');
    return saved ? JSON.parse(saved) : [];
  });

  const [category, setCategory] = useState<Category>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Modal open states
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isTrackingOpen, setIsTrackingOpen] = useState(false);

  // Newsletter email state
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterSubscribed, setNewsletterSubscribed] = useState(false);

  // Persist cart to local storage when updated
  useEffect(() => {
    localStorage.setItem('srm_cart', JSON.stringify(cart));
  }, [cart]);

  // Persist orders to local storage when updated
  useEffect(() => {
    localStorage.setItem('srm_orders', JSON.stringify(orders));
  }, [orders]);

  // Add Item to Shopping Cart
  const handleAddToCart = (product: Product, option: ProductOption, qty: number) => {
    const itemId = `${product.id}-${option.label.replace(/\s+/g, '-')}`;
    
    setCart((prevCart) => {
      const existingIdx = prevCart.findIndex((item) => item.id === itemId);
      if (existingIdx > -1) {
        // Increment quantity of existing option
        const updated = [...prevCart];
        updated[existingIdx].quantity += qty;
        return updated;
      } else {
        // Add as new line item
        return [
          ...prevCart,
          {
            id: itemId,
            product,
            selectedOption: option,
            quantity: qty,
          },
        ];
      }
    });

    // Automatically trigger visual feedback or open the cart
    setIsCartOpen(true);
  };

  // Update Item Quantity inside drawer
  const handleUpdateQuantity = (itemId: string, delta: number) => {
    setCart((prevCart) =>
      prevCart
        .map((item) => {
          if (item.id === itemId) {
            const nextQty = item.quantity + delta;
            return { ...item, quantity: nextQty > 0 ? nextQty : 1 };
          }
          return item;
        })
        .filter((item) => item.quantity > 0)
    );
  };

  // Remove Item from shopping cart
  const handleRemoveItem = (itemId: string) => {
    setCart((prevCart) => prevCart.filter((item) => item.id !== itemId));
  };

  // Add / Edit Custom Note or Cake Text
  const handleUpdateNote = (itemId: string, note: string) => {
    setCart((prevCart) =>
      prevCart.map((item) => (item.id === itemId ? { ...item, customNote: note } : item))
    );
  };

  // Callback on order submission success
  const handleOrderPlaced = (newOrder: Order) => {
    setOrders((prevOrders) => [...prevOrders, newOrder]);
    setCart([]); // Clear cart after order placed
  };

  // Newsletter submission mock
  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newsletterEmail.trim()) {
      setNewsletterSubscribed(true);
      setNewsletterEmail('');
      setTimeout(() => setNewsletterSubscribed(false), 5000);
    }
  };

  // Filter products based on Category and Search Query
  const filteredProducts = PRODUCTS.filter((prod) => {
    const matchesCategory = category === 'all' || prod.category === category;
    const cleanQuery = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !cleanQuery ||
      prod.name.toLowerCase().includes(cleanQuery) ||
      prod.description.toLowerCase().includes(cleanQuery);
    return matchesCategory && matchesSearch;
  });

  const totalCartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const activeOrdersCount = orders.filter((o) => o.status !== 'delivered').length;

  return (
    <div className="min-h-screen bg-[#FEF9F3] text-[#4A2C2A] font-sans flex flex-col antialiased selection:bg-[#D97706]/20">
      {/* HEADER COMPONENT */}
      <Header
        currentCategory={category}
        setCategory={setCategory}
        cartCount={totalCartCount}
        onCartClick={() => setIsCartOpen(true)}
        onOrdersClick={() => setIsTrackingOpen(true)}
        hasActiveOrders={activeOrdersCount > 0}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
      />

      {/* HERO & PROMO STAGE */}
      <section className="relative overflow-hidden bg-[#4A2C2A] text-[#FEF9F3] py-16 sm:py-24 px-4 sm:px-6 lg:px-8">
        {/* Background visual graphics */}
        <div className="absolute inset-0 opacity-5 bg-[radial-gradient(#D97706_1px,transparent_1px)] [background-size:16px_16px]" />
        
        <div className="max-w-7xl mx-auto relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Hero text branding */}
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[#D97706] text-xs font-semibold tracking-wider uppercase animate-fadeIn">
              <Sparkles className="h-3.5 w-3.5 text-[#D97706] animate-spin" />
              <span>Premium Festive Delicacies</span>
            </div>
            
            <h2 className="font-serif font-black text-4xl sm:text-5xl lg:text-6xl text-white tracking-tight leading-none">
              Pure Ghee Sweets & Custom Crafted Cakes
            </h2>
            
            <p className="text-base sm:text-lg text-[#FEF9F3]/90 max-w-xl mx-auto lg:mx-0 leading-relaxed font-light">
              Experience the magic of authentic South Indian sweets crafted with pure cow ghee and custom birthday cakes designed to sweeten your beautiful milestones.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-2">
              <button
                id="hero-explore-btn"
                onClick={() => {
                  setCategory('sweets');
                  document.getElementById('menu-anchor')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-[#D97706] hover:bg-[#D97706]/90 active:scale-98 text-white font-bold text-sm tracking-wide transition-all shadow-lg shadow-[#D97706]/10 cursor-pointer"
              >
                Explore Ghee Sweets
              </button>
              
              <button
                id="hero-cakes-btn"
                onClick={() => {
                  setCategory('cakes');
                  document.getElementById('menu-anchor')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-transparent border border-[#F1E4D8] hover:bg-white/10 active:scale-98 text-white font-semibold text-sm tracking-wide transition-all cursor-pointer"
              >
                Celebration Cakes
              </button>
            </div>
          </div>

        </div>
      </section>

      {/* QUICK HIGHLIGHTS / PROMO STRIP */}
      <section className="bg-white py-8 border-b border-[#F1E4D8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-center sm:text-left">
            <div className="flex flex-col sm:flex-row items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-[#FEF9F3] border border-[#F1E4D8] flex items-center justify-center text-[#D97706] shrink-0">
                <Star className="h-5 w-5 fill-[#D97706] text-[#D97706]" />
              </div>
              <div>
                <h4 className="font-bold text-sm text-[#4A2C2A]">100% Pure Cow Ghee</h4>
                <p className="text-xs text-[#8B5E58] mt-0.5">Crafted with premium high-quality ingredients</p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-[#FEF9F3] border border-[#F1E4D8] flex items-center justify-center text-[#D97706] shrink-0">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div>
                <h4 className="font-bold text-sm text-[#4A2C2A]">Freshly Prepared Daily</h4>
                <p className="text-xs text-[#8B5E58] mt-0.5">No preservatives or artificial coloring</p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-[#FEF9F3] border border-[#F1E4D8] flex items-center justify-center text-[#D97706] shrink-0">
                <HeartHandshake className="h-5 w-5" />
              </div>
              <div>
                <h4 className="font-bold text-sm text-[#4A2C2A]">Bake-to-Order Assurance</h4>
                <p className="text-xs text-[#8B5E58] mt-0.5">Every celebration cake baked perfectly fresh</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* MENU / PRODUCT CATALOG STAGE */}
      <main id="menu-anchor" className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        
        {/* Menu Title header */}
        <div className="flex flex-col md:flex-row items-start md:items-end justify-between gap-4 border-b border-[#F1E4D8] pb-5">
          <div>
            <h2 className="font-serif font-black text-2xl sm:text-3xl text-[#4A2C2A] flex items-center gap-2">
              Our Delicious Menu
              <span className="text-xs font-sans font-bold bg-[#FEF9F3] text-[#D97706] border border-[#F1E4D8] px-3 py-1 rounded-full shrink-0">
                {filteredProducts.length} items
              </span>
            </h2>
            <p className="text-sm text-[#8B5E58] mt-1.5 font-medium">
              Select from our wide array of premium South Indian sweets, fresh baked cakes, and delicious combos.
            </p>
          </div>
        </div>

        {/* Empty Catalog State */}
        {filteredProducts.length === 0 ? (
          <div className="text-center py-20 bg-[#FEF9F3]/40 rounded-3xl border border-[#F1E4D8]">
            <ShoppingBag className="h-12 w-12 text-[#8B5E58]/30 mx-auto mb-3 animate-pulse" />
            <h3 className="font-serif font-bold text-[#4A2C2A] text-lg">
              No delicacies found
            </h3>
            <p className="text-sm text-[#8B5E58]/70 mt-1 max-w-xs mx-auto font-light">
              We couldn't find any match for your search. Try resetting filters or changing the query!
            </p>
            <button
              id="reset-search-btn"
              onClick={() => {
                setCategory('all');
                setSearchQuery('');
              }}
              className="mt-4 px-5 py-2 rounded-full border border-[#F1E4D8] text-[#4A2C2A] font-semibold text-xs hover:bg-[#FEF9F3] cursor-pointer"
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          /* DELICACIES GRID CONTAINER */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {filteredProducts.map((product) => {
              // Calculate if this product has existing quantities in cart
              const existingQty = cart
                .filter((item) => item.product.id === product.id)
                .reduce((sum, item) => sum + item.quantity, 0);

              return (
                <ProductCard
                  key={product.id}
                  product={product}
                  onAddToCart={handleAddToCart}
                  existingCartQuantity={existingQty}
                />
              );
            })}
          </div>
        )}
      </main>

      {/* FOOTER & ADDRESS INFO */}
      <footer className="bg-[#4A2C2A] text-[#FEF9F3]/90 pt-16 pb-8 border-t border-[#F1E4D8]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* SRM About box */}
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <div className="h-10 w-10 rounded-full bg-[#D97706] flex items-center justify-center text-white font-serif font-black text-lg shadow-md">
                SRM
              </div>
              <h3 className="font-serif font-bold text-lg text-white">SRM Sweets & Cakes</h3>
            </div>
            <p className="text-xs text-[#FEF9F3]/70 leading-relaxed font-light">
              Bringing sweet celebration boxes, authentic pure ghee recipes, and fresh baked birthday memories straight to Chennai households for over 25 years.
            </p>
            <div className="flex items-center gap-2 text-xs">
              <span className="h-2 w-2 rounded-full bg-green-500" />
              <span className="font-semibold text-green-400">100% Pure Vegetarian</span>
            </div>
          </div>

          {/* Quick links & Locations */}
          <div className="space-y-3">
            <h4 className="font-serif font-bold text-sm text-white uppercase tracking-wider">Our Branches</h4>
            <ul className="space-y-2 text-xs text-[#FEF9F3]/80 font-light">
              <li className="flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-[#D97706]" />
                <span>Kattankulathur (Main Branch), Chennai</span>
              </li>
              <li className="flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-[#D97706]" />
                <span>Tambaram GST Road, Chennai</span>
              </li>
              <li className="flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-[#D97706]" />
                <span>Chromepet Main Road, Chennai</span>
              </li>
              <li className="flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-[#D97706]" />
                <span>Guindy Junction, Chennai</span>
              </li>
            </ul>
          </div>

          {/* Contact Details */}
          <div className="space-y-3">
            <h4 className="font-serif font-bold text-sm text-white uppercase tracking-wider">Get in Touch</h4>
            <ul className="space-y-2 text-xs text-[#FEF9F3]/80 font-light">
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-[#D97706]" />
                <span>+91 9444 123456 / 044-2745678</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-[#D97706]" />
                <span>orders@srmsweetsandcakes.com</span>
              </li>
              <li className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-[#D97706]" />
                <span>Daily: 09:00 AM - 09:30 PM</span>
              </li>
            </ul>
          </div>

          {/* Newsletter / Discount mock */}
          <div className="space-y-3">
            <h4 className="font-serif font-bold text-sm text-white uppercase tracking-wider">Festive Discounts</h4>
            <p className="text-xs text-[#FEF9F3]/70 font-light">
              Subscribe to get early notifications for festival box bookings and customized birthday cake deals.
            </p>
            <form onSubmit={handleNewsletterSubmit} className="flex gap-2">
              <input
                id="footer-email-input"
                type="email"
                required
                placeholder="yourname@gmail.com"
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                className="bg-white/10 border border-white/20 text-xs px-3 py-2 rounded-lg text-white placeholder-white/40 focus:outline-none focus:ring-1 focus:ring-[#D97706] flex-grow"
              />
              <button
                id="footer-newsletter-btn"
                type="submit"
                className="bg-[#D97706] hover:bg-[#D97706]/90 active:scale-95 text-white p-2 rounded-lg transition-transform cursor-pointer"
                title="Subscribe"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
            {newsletterSubscribed && (
              <p className="text-[10px] text-green-400 font-semibold animate-fadeIn">
                ✓ Success! Checked & subscribed.
              </p>
            )}
          </div>
        </div>

        {/* Bottom credits */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12 pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#FEF9F3]/50">
          <p>© {new Date().getFullYear()} SRM Sweets & Cakes. All rights reserved.</p>
          <div className="flex gap-4">
            <span>Terms of Use</span>
            <span>Privacy Policy</span>
            <span>Help Desk</span>
          </div>
        </div>
      </footer>

      {/* PERSISTENT FLOATING QUICK CART - MOBILE FLOATER */}
      {totalCartCount > 0 && !isCartOpen && (
        <div className="fixed bottom-6 right-6 z-30 animate-scaleIn sm:hidden">
          <button
            id="floating-cart-btn"
            onClick={() => setIsCartOpen(true)}
            className="flex items-center gap-2 px-5 py-3.5 bg-[#D97706] text-white rounded-full shadow-xl shadow-[#D97706]/30 hover:bg-[#D97706]/90 transition-all font-bold text-sm cursor-pointer"
          >
            <ShoppingBag className="h-5 w-5" />
            <span>View Cart</span>
            <span className="bg-white text-[#D97706] font-sans font-black h-5 w-5 rounded-full flex items-center justify-center text-[11px]">
              {totalCartCount}
            </span>
          </button>
        </div>
      )}

      {/* MODAL & DRAWER PORTALS */}
      
      {/* 1. Shopping Cart Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cart}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onUpdateNote={handleUpdateNote}
        onCheckout={() => {
          setIsCartOpen(false);
          setIsCheckoutOpen(true);
        }}
      />

      {/* 2. Checkout & Secure Payments Modal */}
      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        cartItems={cart}
        onOrderPlaced={handleOrderPlaced}
      />

      {/* 3. Live Order History & Tracking Progress Modal */}
      <OrderTracking
        isOpen={isTrackingOpen}
        onClose={() => setIsTrackingOpen(false)}
        orders={orders}
      />
    </div>
  );
}
