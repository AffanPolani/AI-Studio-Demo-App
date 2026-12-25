import { useEffect, useState } from 'react';
import { Check, Minus, Plus, Trash2, X } from 'lucide-react';
import type { CartItem } from '../data/storefront';
import { ProductPlate } from './ProductPlate';

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQty: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onClearBag: () => void;
}

export function CartDrawer({
  open,
  items,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onClearBag,
}: CartDrawerProps) {
  const [orderPlaced, setOrderPlaced] = useState<string | null>(null);

  useEffect(() => {
    if (!open) {
      setOrderPlaced(null);
      return;
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shipping = subtotal === 0 || subtotal >= 300 ? 0 : 18;
  const total = subtotal + shipping;

  const handlePlaceOrder = () => {
    const orderNum = `FM-${Math.floor(1040 + Math.random() * 8900)}`;
    setOrderPlaced(orderNum);
    onClearBag();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/45"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-[#FAF9F6] text-[#18181B] h-full flex flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-black/8">
          <h2 className="font-serif text-xl font-medium">
            Shopping Bag
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close bag"
            className="p-1.5 rounded-lg text-[#5A5D64] hover:text-[#18181B] hover:bg-black/5 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {orderPlaced ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-16">
              <div className="w-12 h-12 rounded-full bg-[#1F4E46]/10 text-[#1F4E46] flex items-center justify-center mb-4">
                <Check className="w-6 h-6" />
              </div>
              <p className="text-xs font-mono text-[#6B6E75] mb-1">
                Demo Order Confirmed
              </p>
              <h3 className="font-serif text-2xl font-medium mb-2">
                Order {orderPlaced}
              </h3>
              <p className="text-sm text-[#5A5D64] max-w-xs leading-relaxed">
                This confirms the shared checkout flow works seamlessly across
                Catalog, 3D Showcase, and Editorial storefronts.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-7 px-5 py-2.5 rounded-lg bg-[#18181B] text-[#FAF9F6] text-xs font-medium hover:bg-[#2E2F34] transition-colors cursor-pointer"
              >
                Continue Exploring
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-16">
              <p className="text-base font-medium text-[#18181B]">
                Your bag is empty
              </p>
              <p className="mt-1.5 text-sm text-[#5A5D64] max-w-xs">
                Add items from any template — selections carry across Catalog,
                3D Showcase, and Editorial views.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-black/8">
              {items.map((item) => (
                <li key={item.key} className="py-4 flex gap-4">
                  <div className="w-20 h-16 rounded-lg overflow-hidden bg-[#ECEBE6] shrink-0">
                    <ProductPlate
                      product={{
                        name: item.name,
                        image: item.image,
                        svgPlate: item.svgPlate,
                        category: 'Desk',
                      }}
                      aspectClass="aspect-[4/3]"
                      className="h-full"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-medium text-[#18181B] truncate">
                        {item.name}
                      </p>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.key)}
                        aria-label={`Remove ${item.name}`}
                        className="text-[#868991] hover:text-[#18181B] transition-colors cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <p className="text-xs text-[#6B6E75] flex items-center gap-1.5 mt-0.5">
                      <span
                        className="w-2.5 h-2.5 rounded-full border border-black/15 inline-block"
                        style={{ backgroundColor: item.swatchHex }}
                      />
                      <span>{item.finishName}</span>
                    </p>
                    <div className="mt-3 flex items-center justify-between">
                      <div className="inline-flex items-center border border-black/12 rounded-md">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.key, -1)}
                          aria-label="Decrease quantity"
                          className="p-1.5 text-[#5A5D64] hover:text-[#18181B] cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="px-2.5 text-xs font-mono tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.key, 1)}
                          aria-label="Increase quantity"
                          className="p-1.5 text-[#5A5D64] hover:text-[#18181B] cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                      <span className="text-sm font-medium tabular-nums">
                        ${(item.price * item.quantity).toLocaleString()}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {!orderPlaced && items.length > 0 && (
          <div className="p-6 border-t border-black/10 bg-[#FAF9F6] space-y-4">
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-[#5A5D64]">
                <span>Subtotal</span>
                <span className="font-mono tabular-nums text-[#18181B]">
                  ${subtotal.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between text-[#5A5D64]">
                <span>Shipping</span>
                <span className="font-mono tabular-nums text-[#18181B]">
                  {shipping === 0 ? 'Complimentary' : `$${shipping}`}
                </span>
              </div>
              <div className="pt-2 border-t border-black/8 flex justify-between font-medium text-base">
                <span>Total</span>
                <span className="font-mono tabular-nums">
                  ${total.toLocaleString()}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={handlePlaceOrder}
              className="w-full py-3 rounded-lg bg-[#1F4E46] text-white text-sm font-medium hover:bg-[#173D36] transition-colors cursor-pointer"
            >
              Complete Demo Order
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
