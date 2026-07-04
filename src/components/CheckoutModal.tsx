import React, { useState } from 'react';
import { X, CheckCircle, CreditCard, Smartphone, Check, Loader2, ArrowLeft, Truck } from 'lucide-react';
import { CartItem, OrderDetails, Order } from '../types';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  onOrderPlaced: (order: Order) => void;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  isOpen,
  onClose,
  cartItems,
  onOrderPlaced,
}) => {
  const [step, setStep] = useState<'details' | 'payment' | 'submitting' | 'confirmed'>('details');
  const [details, setDetails] = useState<OrderDetails>({
    name: '',
    phone: '',
    address: '',
    deliveryDate: new Date(Date.now() + 86400000).toISOString().split('T')[0], // tomorrow
    deliveryTime: '11:00 AM - 01:00 PM',
    paymentMethod: 'upi',
    upiId: '',
    cardNumber: '',
    cardExpiry: '',
    cardCvv: '',
  });

  const [formErrors, setFormErrors] = useState<{ [key: string]: string }>({});
  const [currentOrder, setCurrentOrder] = useState<Order | null>(null);

  if (!isOpen) return null;

  const subtotal = cartItems.reduce((acc, item) => acc + item.selectedOption.price * item.quantity, 0);
  const tax = Math.round(subtotal * 0.05); // 5% GST
  const deliveryFee = subtotal > 500 ? 0 : 40;
  const total = subtotal + tax + deliveryFee;

  const validateDetails = (): boolean => {
    const errors: { [key: string]: string } = {};
    if (!details.name.trim()) errors.name = 'Name is required';
    if (!details.phone.trim()) {
      errors.phone = 'Phone number is required';
    } else if (!/^\d{10}$/.test(details.phone.trim())) {
      errors.phone = 'Enter a valid 10-digit phone number';
    }
    if (!details.address.trim()) errors.address = 'Delivery address is required';
    if (!details.deliveryDate) errors.deliveryDate = 'Delivery date is required';

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleNextToPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateDetails()) {
      setStep('payment');
    }
  };

  const handleBackToDetails = () => {
    setStep('details');
  };

  const validatePayment = (): boolean => {
    const errors: { [key: string]: string } = {};
    if (details.paymentMethod === 'upi' && !details.upiId?.trim()) {
      errors.upiId = 'UPI ID is required';
    } else if (details.paymentMethod === 'card') {
      if (!details.cardNumber?.trim() || details.cardNumber.replace(/\s+/g, '').length !== 16) {
        errors.cardNumber = 'Valid 16-digit card number is required';
      }
      if (!details.cardExpiry?.trim() || !/^\d{2}\/\d{2}$/.test(details.cardExpiry)) {
        errors.cardExpiry = 'Expiry date (MM/YY) is required';
      }
      if (!details.cardCvv?.trim() || details.cardCvv.length !== 3) {
        errors.cardCvv = '3-digit CVV is required';
      }
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handlePlaceOrder = () => {
    if (details.paymentMethod !== 'cod' && !validatePayment()) {
      return;
    }

    setStep('submitting');

    // Simulate order placement progress (delightful UX)
    setTimeout(() => {
      const orderId = 'SRM-' + Math.floor(100000 + Math.random() * 900000);
      const newOrder: Order = {
        id: orderId,
        items: [...cartItems],
        details: { ...details },
        subtotal,
        tax,
        deliveryFee,
        total,
        status: 'preparing',
        createdAt: new Date().toISOString(),
      };

      setCurrentOrder(newOrder);
      setStep('confirmed');
      onOrderPlaced(newOrder);
    }, 2500);
  };

  return (
    <div id="checkout-modal-overlay" className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
      {/* Backdrop */}
      <div className="fixed inset-0 bg-[#4A2C2A]/50 backdrop-blur-md" onClick={step !== 'submitting' && step !== 'confirmed' ? onClose : undefined} />

      {/* Main Content Modal */}
      <div id="checkout-modal" className="relative bg-white rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden border border-[#F1E4D8] flex flex-col z-10 max-h-[90vh] animate-scaleIn">
        {/* Header (Hidden on submitting and confirmed stages) */}
        {step !== 'submitting' && step !== 'confirmed' && (
          <div className="px-6 py-5 border-b border-[#F1E4D8] flex items-center justify-between bg-[#FEF9F3]">
            <h3 className="font-serif font-bold text-lg text-[#4A2C2A]">
              {step === 'details' ? 'Delivery Details' : 'Secure Payment'}
            </h3>
            <button
              id="close-checkout-btn"
              onClick={onClose}
              className="p-1.5 rounded-full text-[#4A2C2A] hover:bg-[#FEF9F3] transition-colors cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        )}

        {/* Scrollable Container */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* STEP 1: Details */}
          {step === 'details' && (
            <form onSubmit={handleNextToPayment} className="space-y-4">
              {/* Name */}
              <div>
                <label className="block text-xs font-bold text-[#8B5E58] uppercase tracking-wide mb-1.5">
                  Full Name *
                </label>
                <input
                  id="checkout-name-input"
                  type="text"
                  value={details.name}
                  onChange={(e) => setDetails({ ...details, name: e.target.value })}
                  placeholder="E.g., Dhinakaran"
                  className={`w-full px-4 py-2.5 rounded-xl border bg-[#FEF9F3]/30 text-[#4A2C2A] placeholder-[#8B5E58]/40 focus:outline-none focus:ring-2 text-sm transition-all ${
                    formErrors.name ? 'border-rose-500 focus:ring-rose-200' : 'border-[#F1E4D8] focus:ring-amber-200'
                  }`}
                />
                {formErrors.name && <p className="text-rose-500 text-xs mt-1 font-medium">{formErrors.name}</p>}
              </div>

              {/* Phone */}
              <div>
                <label className="block text-xs font-bold text-[#8B5E58] uppercase tracking-wide mb-1.5">
                  Mobile Number *
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-2.5 text-sm font-semibold text-[#8B5E58]">+91</span>
                  <input
                    id="checkout-phone-input"
                    type="tel"
                    maxLength={10}
                    value={details.phone}
                    onChange={(e) => setDetails({ ...details, phone: e.target.value.replace(/\D/g, '') })}
                    placeholder="9876543210"
                    className={`w-full pl-14 pr-4 py-2.5 rounded-xl border bg-[#FEF9F3]/30 text-[#4A2C2A] focus:outline-none focus:ring-2 text-sm transition-all ${
                      formErrors.phone ? 'border-rose-500 focus:ring-rose-200' : 'border-[#F1E4D8] focus:ring-amber-200'
                    }`}
                  />
                </div>
                {formErrors.phone && <p className="text-rose-500 text-xs mt-1 font-medium">{formErrors.phone}</p>}
              </div>

              {/* Delivery Address */}
              <div>
                <label className="block text-xs font-bold text-[#8B5E58] uppercase tracking-wide mb-1.5">
                  Delivery Address *
                </label>
                <textarea
                  id="checkout-address-input"
                  value={details.address}
                  onChange={(e) => setDetails({ ...details, address: e.target.value })}
                  placeholder="Door No, Street Name, Locality..."
                  rows={3}
                  className={`w-full px-4 py-2.5 rounded-xl border bg-[#FEF9F3]/30 text-[#4A2C2A] placeholder-[#8B5E58]/40 focus:outline-none focus:ring-2 text-sm transition-all ${
                    formErrors.address ? 'border-rose-500 focus:ring-rose-200' : 'border-[#F1E4D8] focus:ring-amber-200'
                  }`}
                />
                {formErrors.address && <p className="text-rose-500 text-xs mt-1 font-medium">{formErrors.address}</p>}
              </div>

              {/* Delivery Date & Time slots */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#8B5E58] uppercase tracking-wide mb-1.5">
                    Delivery Date *
                  </label>
                  <input
                    id="checkout-date-input"
                    type="date"
                    min={new Date().toISOString().split('T')[0]}
                    value={details.deliveryDate}
                    onChange={(e) => setDetails({ ...details, deliveryDate: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-[#F1E4D8] bg-[#FEF9F3]/30 text-[#4A2C2A] focus:outline-none focus:ring-2 focus:ring-[#D97706] text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#8B5E58] uppercase tracking-wide mb-1.5">
                    Delivery Time Slot *
                  </label>
                  <select
                    id="checkout-time-select"
                    value={details.deliveryTime}
                    onChange={(e) => setDetails({ ...details, deliveryTime: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-[#F1E4D8] bg-[#FEF9F3]/30 text-[#4A2C2A] focus:outline-none focus:ring-2 focus:ring-[#D97706] text-sm cursor-pointer"
                  >
                    <option value="09:00 AM - 11:00 AM">09:00 AM - 11:00 AM</option>
                    <option value="11:00 AM - 01:00 PM">11:00 AM - 01:00 PM</option>
                    <option value="01:00 PM - 03:00 PM">01:00 PM - 03:00 PM</option>
                    <option value="03:00 PM - 06:00 PM">03:00 PM - 06:00 PM</option>
                    <option value="06:00 PM - 09:00 PM">06:00 PM - 09:00 PM</option>
                  </select>
                </div>
              </div>

              {/* Order total display in details step */}
              <div className="bg-[#FEF9F3] rounded-2xl p-4 flex items-center justify-between text-[#4A2C2A] font-serif border border-[#F1E4D8]">
                <div>
                  <p className="text-xs text-[#8B5E58] font-sans font-semibold uppercase">Total Amount</p>
                  <p className="text-xs text-[#D97706] font-sans">
                    {cartItems.length} items selected
                  </p>
                </div>
                <div className="text-2xl font-black text-[#4A2C2A]">₹{total}</div>
              </div>

              {/* Form submit footer */}
              <button
                id="checkout-next-btn"
                type="submit"
                className="w-full py-3.5 px-4 rounded-full bg-[#D97706] hover:bg-[#D97706]/90 text-white font-semibold text-sm transition-all shadow-md shadow-[#D97706]/15 cursor-pointer"
              >
                Proceed to Payment
              </button>
            </form>
          )}

          {/* STEP 2: Payment options */}
          {step === 'payment' && (
            <div className="space-y-6">
              {/* Payment Methods selector */}
              <div>
                <label className="block text-xs font-bold text-[#8B5E58] uppercase tracking-wide mb-3">
                  Select Payment Method
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {/* UPI Button */}
                  <button
                    id="pay-method-upi"
                    type="button"
                    onClick={() => {
                      setDetails({ ...details, paymentMethod: 'upi' });
                      setFormErrors({});
                    }}
                    className={`flex flex-col items-center justify-center p-4 rounded-2xl border transition-all text-center gap-2 cursor-pointer ${
                      details.paymentMethod === 'upi'
                        ? 'border-[#D97706] bg-[#FEF9F3] text-[#4A2C2A] font-semibold shadow-sm'
                        : 'border-[#F1E4D8] hover:bg-[#FEF9F3]/20 text-[#8B5E58]'
                    }`}
                  >
                    <Smartphone className="h-5 w-5 text-[#D97706]" />
                    <span className="text-xs">UPI</span>
                  </button>

                  {/* Card Button */}
                  <button
                    id="pay-method-card"
                    type="button"
                    onClick={() => {
                      setDetails({ ...details, paymentMethod: 'card' });
                      setFormErrors({});
                    }}
                    className={`flex flex-col items-center justify-center p-4 rounded-2xl border transition-all text-center gap-2 cursor-pointer ${
                      details.paymentMethod === 'card'
                        ? 'border-[#D97706] bg-[#FEF9F3] text-[#4A2C2A] font-semibold shadow-sm'
                        : 'border-[#F1E4D8] hover:bg-[#FEF9F3]/20 text-[#8B5E58]'
                    }`}
                  >
                    <CreditCard className="h-5 w-5 text-[#D97706]" />
                    <span className="text-xs">Card</span>
                  </button>

                  {/* COD Button */}
                  <button
                    id="pay-method-cod"
                    type="button"
                    onClick={() => {
                      setDetails({ ...details, paymentMethod: 'cod' });
                      setFormErrors({});
                    }}
                    className={`flex flex-col items-center justify-center p-4 rounded-2xl border transition-all text-center gap-2 cursor-pointer ${
                      details.paymentMethod === 'cod'
                        ? 'border-[#D97706] bg-[#FEF9F3] text-[#4A2C2A] font-semibold shadow-sm'
                        : 'border-[#F1E4D8] hover:bg-[#FEF9F3]/20 text-[#8B5E58]'
                    }`}
                  >
                    <Truck className="h-5 w-5 text-[#D97706]" />
                    <span className="text-xs">COD</span>
                  </button>
                </div>
              </div>

              {/* Sub-form based on payment method */}
              <div className="p-5 bg-[#FEF9F3]/40 rounded-3xl border border-[#F1E4D8] space-y-4">
                {/* UPI Sub-form */}
                {details.paymentMethod === 'upi' && (
                  <div className="space-y-4 flex flex-col items-center">
                    <p className="text-xs text-[#4A2C2A]/90 text-center font-medium">
                      Scan the QR code below or enter your UPI ID to pay securely.
                    </p>

                    {/* QR Code Graphic */}
                    <div className="bg-white p-4 rounded-2xl border-2 border-dashed border-[#F1E4D8] flex flex-col items-center gap-2 shadow-sm">
                      <div className="h-32 w-32 bg-[#4A2C2A]/5 flex items-center justify-center rounded-lg relative overflow-hidden">
                        <div className="absolute inset-2 grid grid-cols-4 gap-1 opacity-85">
                          <div className="bg-[#4A2C2A] border-t-4 border-l-4 border-[#4A2C2A]" />
                          <div className="bg-[#4A2C2A]" />
                          <div className="bg-transparent" />
                          <div className="bg-[#4A2C2A] border-t-4 border-r-4 border-[#4A2C2A]" />

                          <div className="bg-transparent" />
                          <div className="bg-[#4A2C2A]" />
                          <div className="bg-[#4A2C2A]" />
                          <div className="bg-transparent" />

                          <div className="bg-[#4A2C2A]" />
                          <div className="bg-transparent" />
                          <div className="bg-[#4A2C2A]" />
                          <div className="bg-[#4A2C2A]" />

                          <div className="bg-[#4A2C2A] border-b-4 border-l-4 border-[#4A2C2A]" />
                          <div className="bg-transparent" />
                          <div className="bg-[#4A2C2A]" />
                          <div className="bg-[#4A2C2A] border-b-4 border-r-4 border-[#4A2C2A]" />
                        </div>
                        {/* Tiny center branding */}
                        <div className="h-8 w-8 bg-white border border-[#F1E4D8] rounded-full flex items-center justify-center shadow-sm z-10">
                          <span className="font-serif font-black text-[9px] text-[#D97706]">SRM</span>
                        </div>
                      </div>
                      <p className="font-mono text-[10px] font-bold text-[#4A2C2A] tracking-wider">UPI: srmsweets@oksbi</p>
                    </div>

                    <div className="w-full text-center">
                      <span className="text-xs text-[#8B5E58]/60 font-semibold">OR</span>
                    </div>

                    {/* UPI ID Input */}
                    <div className="w-full">
                      <label className="block text-xs font-bold text-[#8B5E58] mb-1.5">
                        Enter UPI ID
                      </label>
                      <input
                        id="checkout-upi-input"
                        type="text"
                        value={details.upiId || ''}
                        onChange={(e) => setDetails({ ...details, upiId: e.target.value })}
                        placeholder="username@okhdfc"
                        className={`w-full px-4 py-2 rounded-xl border bg-white focus:outline-none focus:ring-2 text-sm transition-all ${
                          formErrors.upiId ? 'border-rose-500 focus:ring-rose-200' : 'border-[#F1E4D8] focus:ring-amber-200'
                        }`}
                      />
                      {formErrors.upiId && <p className="text-rose-500 text-xs mt-1 font-medium">{formErrors.upiId}</p>}
                    </div>
                  </div>
                )}

                {/* Card Sub-form */}
                {details.paymentMethod === 'card' && (
                  <div className="space-y-3">
                    {/* Card Number */}
                    <div>
                      <label className="block text-xs font-bold text-[#8B5E58] mb-1.5">
                        Card Number
                      </label>
                      <input
                        id="checkout-card-num"
                        type="text"
                        maxLength={19}
                        value={details.cardNumber || ''}
                        onChange={(e) => {
                          const formatted = e.target.value
                            .replace(/\s+/g, '')
                            .replace(/(\d{4})/g, '$1 ')
                            .trim();
                          setDetails({ ...details, cardNumber: formatted });
                        }}
                        placeholder="4111 2222 3333 4444"
                        className={`w-full px-4 py-2.5 rounded-xl border bg-white focus:outline-none focus:ring-2 text-sm transition-all ${
                          formErrors.cardNumber ? 'border-rose-500 focus:ring-rose-200' : 'border-[#F1E4D8] focus:ring-amber-200'
                        }`}
                      />
                      {formErrors.cardNumber && <p className="text-rose-500 text-xs mt-1 font-medium">{formErrors.cardNumber}</p>}
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      {/* Expiry */}
                      <div>
                        <label className="block text-xs font-bold text-[#8B5E58] mb-1.5">
                          Expiry Date
                        </label>
                        <input
                          id="checkout-card-expiry"
                          type="text"
                          maxLength={5}
                          value={details.cardExpiry || ''}
                          onChange={(e) => {
                            let val = e.target.value.replace(/\D/g, '');
                            if (val.length > 2) {
                              val = val.substring(0, 2) + '/' + val.substring(2, 4);
                            }
                            setDetails({ ...details, cardExpiry: val });
                          }}
                          placeholder="MM/YY"
                          className={`w-full px-4 py-2.5 rounded-xl border bg-white focus:outline-none focus:ring-2 text-sm transition-all ${
                            formErrors.cardExpiry ? 'border-rose-500 focus:ring-rose-200' : 'border-[#F1E4D8] focus:ring-amber-200'
                          }`}
                        />
                        {formErrors.cardExpiry && <p className="text-rose-500 text-xs mt-1 font-medium">{formErrors.cardExpiry}</p>}
                      </div>

                      {/* CVV */}
                      <div>
                        <label className="block text-xs font-bold text-[#8B5E58] mb-1.5">
                          CVV
                        </label>
                        <input
                          id="checkout-card-cvv"
                          type="password"
                          maxLength={3}
                          value={details.cardCvv || ''}
                          onChange={(e) => setDetails({ ...details, cardCvv: e.target.value.replace(/\D/g, '') })}
                          placeholder="•••"
                          className={`w-full px-4 py-2.5 rounded-xl border bg-white focus:outline-none focus:ring-2 text-sm transition-all ${
                            formErrors.cardCvv ? 'border-rose-500 focus:ring-rose-200' : 'border-[#F1E4D8] focus:ring-amber-200'
                          }`}
                        />
                        {formErrors.cardCvv && <p className="text-rose-500 text-xs mt-1 font-medium">{formErrors.cardCvv}</p>}
                      </div>
                    </div>
                  </div>
                )}

                {/* COD Info */}
                {details.paymentMethod === 'cod' && (
                  <div className="text-center py-4 text-[#4A2C2A]">
                    <p className="font-sans font-bold text-sm">
                      Cash on Delivery selected!
                    </p>
                    <p className="text-xs text-[#8B5E58] mt-1 max-w-xs mx-auto">
                      Simply pay with Cash or UPI directly to our delivery executive when your hot, fresh box arrives.
                    </p>
                  </div>
                )}
              </div>

              {/* Back & Pay buttons */}
              <div className="flex gap-3">
                <button
                  id="checkout-back-btn"
                  type="button"
                  onClick={handleBackToDetails}
                  className="flex-1 py-3 px-4 rounded-full border border-[#F1E4D8] text-[#4A2C2A] font-semibold text-sm hover:bg-[#FEF9F3] flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span>Go Back</span>
                </button>

                <button
                  id="checkout-pay-btn"
                  type="button"
                  onClick={handlePlaceOrder}
                  className="flex-[2] py-3 px-4 rounded-full bg-[#D97706] hover:bg-[#D97706]/90 text-white font-bold text-sm transition-all shadow-md shadow-[#D97706]/20 cursor-pointer"
                >
                  Place Order & Pay (₹{total})
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: Submitting State (Animate checkout) */}
          {step === 'submitting' && (
            <div className="py-16 text-center space-y-4">
              <Loader2 className="h-14 w-14 text-[#D97706] animate-spin mx-auto" />
              <div className="space-y-1.5">
                <h4 className="font-serif font-bold text-xl text-[#4A2C2A]">
                  Securing transaction...
                </h4>
                <p className="text-sm text-[#8B5E58] max-w-xs mx-auto font-light">
                  Transmitting order details securely. Delicious pastries are being reserved for you.
                </p>
              </div>
            </div>
          )}

          {/* STEP 4: Order Confirmed Screen */}
          {step === 'confirmed' && currentOrder && (
            <div className="py-6 text-center space-y-6 animate-scaleIn">
              <div className="h-20 w-20 bg-green-50 rounded-full border-4 border-green-200 flex items-center justify-center mx-auto text-green-600 shadow-inner">
                <Check className="h-10 w-10 stroke-[3]" />
              </div>

              <div className="space-y-1">
                <h3 className="font-serif font-bold text-2xl text-[#4A2C2A]">
                  Order Placed Successfully!
                </h3>
                <p className="text-xs text-green-700 bg-green-50 rounded-full py-1 px-4 inline-block font-semibold border border-green-200">
                  Order ID: {currentOrder.id}
                </p>
              </div>

              <p className="text-sm text-[#4A2C2A]/90 max-w-sm mx-auto leading-relaxed">
                Thank you, {details.name}! Your order has been dispatched to our kitchen. SRM chefs are beginning production.
              </p>

              {/* Order summary box */}
              <div className="p-5 bg-[#FEF9F3]/40 rounded-3xl border border-[#F1E4D8] text-left text-sm space-y-3 max-w-md mx-auto">
                <p className="font-bold text-[#4A2C2A] border-b border-[#F1E4D8]/60 pb-1">
                  Delivery Details
                </p>
                <div className="grid grid-cols-3 gap-y-1.5 text-xs text-[#4A2C2A]/80">
                  <span className="font-semibold">Address:</span>
                  <span className="col-span-2 truncate font-medium">{currentOrder.details.address}</span>

                  <span className="font-semibold">Date:</span>
                  <span className="col-span-2 font-medium">{currentOrder.details.deliveryDate}</span>

                  <span className="font-semibold">Time Slot:</span>
                  <span className="col-span-2 font-medium">{currentOrder.details.deliveryTime}</span>

                  <span className="font-semibold">Payment:</span>
                  <span className="col-span-2 font-medium uppercase">{currentOrder.details.paymentMethod}</span>
                </div>
              </div>

              {/* Finish Button */}
              <button
                id="checkout-confirmed-done"
                onClick={onClose}
                className="w-full py-3.5 px-4 rounded-full bg-[#4A2C2A] hover:bg-[#4A2C2A]/90 text-[#FEF9F3] font-semibold text-sm transition-all cursor-pointer shadow-md shadow-[#4A2C2A]/20"
              >
                Continue Shopping
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
