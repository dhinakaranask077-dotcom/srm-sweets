import React, { useState, useEffect } from 'react';
import { X, Clock, MapPin, ChevronRight, Check } from 'lucide-react';
import { Order } from '../types';

interface OrderTrackingProps {
  isOpen: boolean;
  onClose: () => void;
  orders: Order[];
}

export const OrderTracking: React.FC<OrderTrackingProps> = ({
  isOpen,
  onClose,
  orders,
}) => {
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);

  // Set initial selected order to the newest one
  useEffect(() => {
    if (orders.length > 0 && !selectedOrderId) {
      setSelectedOrderId(orders[orders.length - 1].id);
    }
  }, [orders, selectedOrderId]);

  if (!isOpen) return null;

  const activeOrder = orders.find((o) => o.id === selectedOrderId) || orders[orders.length - 1];

  const getStatusStep = (status: Order['status']): number => {
    switch (status) {
      case 'pending':
        return 1;
      case 'preparing':
        return 2;
      case 'dispatched':
        return 3;
      case 'delivered':
        return 4;
      default:
        return 1;
    }
  };

  const steps = [
    { labelEn: 'Order Confirmed', descEn: 'We received your order' },
    { labelEn: 'In Kitchen', descEn: 'Baking & preparing fresh' },
    { labelEn: 'Dispatched', descEn: 'Out with delivery agent' },
    { labelEn: 'Delivered', descEn: 'Enjoy your delicacies!' },
  ];

  return (
    <div id="order-tracking-overlay" className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="fixed inset-0 bg-[#4A2C2A]/50 backdrop-blur-md" onClick={onClose} />

      {/* Main Panel */}
      <div id="order-tracking-modal" className="relative bg-white rounded-3xl w-full max-w-2xl shadow-2xl overflow-hidden border border-[#F1E4D8] flex flex-col md:flex-row z-10 h-[80vh] max-h-[600px] animate-scaleIn">
        {/* Left Side: Order list selection */}
        <div className="w-full md:w-1/3 border-r border-[#F1E4D8] flex flex-col bg-[#FEF9F3]/40">
          <div className="p-4 border-b border-[#F1E4D8] flex items-center justify-between">
            <h4 className="font-serif font-bold text-[#4A2C2A]">
              Order History
            </h4>
            <button
              id="close-tracking-left-btn"
              onClick={onClose}
              className="md:hidden p-1 rounded-full text-[#4A2C2A] hover:bg-[#FEF9F3] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-2 space-y-2">
            {orders.length === 0 ? (
              <div className="text-center py-12 text-[#8B5E58]/60 text-xs">
                No placed orders yet.
              </div>
            ) : (
              orders
                .slice()
                .reverse()
                .map((order) => {
                  const isSelected = order.id === selectedOrderId;
                  return (
                    <button
                      key={order.id}
                      id={`tracking-select-${order.id}`}
                      onClick={() => setSelectedOrderId(order.id)}
                      className={`w-full text-left p-3 rounded-2xl border transition-all flex items-center justify-between cursor-pointer ${
                        isSelected
                          ? 'bg-[#FEF9F3] border-[#D97706] shadow-sm'
                          : 'bg-white border-[#F1E4D8] hover:bg-[#FEF9F3]/50'
                      }`}
                    >
                      <div>
                        <span className="font-sans font-bold text-xs text-[#4A2C2A] block">
                          {order.id}
                        </span>
                        <span className="text-[10px] text-[#8B5E58] block mt-0.5">
                          {new Date(order.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <div className="flex items-center gap-1">
                        <span className="font-bold text-xs text-[#4A2C2A]">₹{order.total}</span>
                        <ChevronRight className="h-4 w-4 text-[#8B5E58]/60" />
                      </div>
                    </button>
                  );
                })
            )}
          </div>
        </div>

        {/* Right Side: Active tracker details */}
        <div className="flex-1 flex flex-col min-w-0 bg-white">
          {/* Header */}
          <div className="p-5 border-b border-[#F1E4D8] flex items-center justify-between">
            <div>
              <h3 className="font-serif font-bold text-[#4A2C2A] text-lg">
                Order Status
              </h3>
              {activeOrder && (
                <span className="text-xs text-[#8B5E58] font-mono">
                  ID: {activeOrder.id}
                </span>
              )}
            </div>
            <button
              id="close-tracking-right-btn"
              onClick={onClose}
              className="hidden md:block p-1.5 rounded-full text-[#4A2C2A] hover:bg-[#FEF9F3] cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {!activeOrder ? (
              <div className="flex flex-col items-center justify-center h-full text-center py-12">
                <div className="h-16 w-16 rounded-full bg-[#FEF9F3] flex items-center justify-center mb-4">
                  <Clock className="h-8 w-8 text-[#8B5E58]/40" />
                </div>
                <h4 className="font-serif font-bold text-[#4A2C2A]">
                  Select an Order
                </h4>
                <p className="text-xs text-[#8B5E58] max-w-xs mt-1">
                  Select any order from the left sidebar history to check its realtime tracking step.
                </p>
              </div>
            ) : (
              <div className="space-y-6 font-sans">
                {/* Header Status box */}
                <div className="bg-[#FEF9F3]/50 border border-[#F1E4D8] rounded-2xl p-4 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="relative flex h-3.5 w-3.5">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-green-500"></span>
                    </span>
                    <span className="text-sm font-bold text-[#4A2C2A]">
                      Freshly Preparing in Kitchen
                    </span>
                  </div>
                  <span className="text-xs text-[#D97706] font-semibold bg-[#FEF9F3] border border-[#F1E4D8] py-1 px-3 rounded-full">
                    Live Track
                  </span>
                </div>

                {/* Tracking Progress Timeline */}
                <div className="space-y-6 pl-4 relative before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-[2px] before:bg-[#F1E4D8]">
                  {steps.map((step, idx) => {
                    const stepNum = idx + 1;
                    const activeStepNum = getStatusStep(activeOrder.status);
                    const isCompleted = stepNum <= activeStepNum;
                    const isCurrent = stepNum === activeStepNum;

                    return (
                      <div key={idx} className="flex gap-4 relative animate-fadeIn">
                        {/* Dot indicator */}
                        <div
                          className={`h-6 w-6 rounded-full flex items-center justify-center z-10 transition-all border-2 ${
                            isCompleted
                              ? 'bg-[#4A2C2A] border-[#4A2C2A] text-white'
                              : 'bg-white border-[#F1E4D8] text-[#8B5E58]'
                          } ${isCurrent ? 'ring-4 ring-[#FEF9F3] scale-105' : ''}`}
                        >
                          {isCompleted ? (
                            <Check className="h-3 w-3 stroke-[3]" />
                          ) : (
                            <span className="text-[10px] font-bold">{stepNum}</span>
                          )}
                        </div>

                        {/* Text */}
                        <div>
                          <h5
                            className={`font-sans font-bold text-sm ${
                              isCompleted ? 'text-[#4A2C2A]' : 'text-[#8B5E58]/40'
                            }`}
                          >
                            {step.labelEn}
                          </h5>
                          <p className="text-xs text-[#8B5E58] mt-0.5 font-light">
                            {step.descEn}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Delivery Information details */}
                <div className="border-t border-[#F1E4D8] pt-5 space-y-3 text-xs">
                  <div className="flex items-start gap-2 text-[#4A2C2A]/90">
                    <MapPin className="h-4 w-4 text-[#D97706] shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold text-[#4A2C2A]">Delivery Destination</p>
                      <p className="mt-0.5 font-light">{activeOrder.details.address}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2 text-[#4A2C2A]/90">
                    <Clock className="h-4 w-4 text-[#D97706] shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold text-[#4A2C2A]">Expected Handover</p>
                      <p className="mt-0.5 font-light">
                        {activeOrder.details.deliveryDate} | {activeOrder.details.deliveryTime}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Items Summarized list */}
                <div className="border-t border-[#F1E4D8] pt-4">
                  <p className="text-xs font-bold text-[#4A2C2A] uppercase tracking-wider mb-2">
                    Ordered Items
                  </p>
                  <div className="space-y-1.5">
                    {activeOrder.items.map((it) => (
                      <div key={it.id} className="flex justify-between items-center text-xs text-[#4A2C2A]/80">
                        <span className="font-medium truncate max-w-[220px]">
                          {it.product.name} ({it.selectedOption.label}) x {it.quantity}
                        </span>
                        <span className="font-semibold text-[#4A2C2A]">₹{it.selectedOption.price * it.quantity}</span>
                      </div>
                    ))}
                    <div className="border-t border-dashed border-[#F1E4D8] my-1.5" />
                    <div className="flex justify-between items-center text-sm font-bold text-[#4A2C2A]">
                      <span>Grand Total Paid:</span>
                      <span className="text-base text-[#D97706]">₹{activeOrder.total}</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
