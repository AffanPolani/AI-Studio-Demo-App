/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import {
  FINISHES,
  SHOWCASE_PRODUCTS,
  type CartItem,
  type FinishId,
  type Model3DId,
  type ProductItem,
  type TemplateRoute,
} from './data/storefront';
import { TopBar } from './components/TopBar';
import { CatalogView } from './components/CatalogView';
import { Showcase3DView } from './components/Showcase3DView';
import { EditorialView } from './components/EditorialView';
import { CompareView } from './components/CompareView';
import { ProductDrawer } from './components/ProductDrawer';
import { CartDrawer } from './components/CartDrawer';

const BAG_STORAGE_KEY = 'forma_storefront_bag_v1';

function loadSavedBag(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(BAG_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [activeRoute, setActiveRoute] = useState<TemplateRoute>('catalog');
  const [activeModelId, setActiveModelId] = useState<Model3DId>('headphones');
  const [activeFinishId, setActiveFinishId] = useState<FinishId>('obsidian');
  const [selectedProduct, setSelectedProduct] = useState<ProductItem | null>(null);
  const [bagOpen, setBagOpen] = useState(false);
  const [bag, setBag] = useState<CartItem[]>(loadSavedBag);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(BAG_STORAGE_KEY, JSON.stringify(bag));
    } catch {
      // Ignore storage quota errors
    }
  }, [bag]);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2400);
    return () => window.clearTimeout(t);
  }, [toast]);

  const navigate = (route: TemplateRoute) => {
    setActiveRoute(route);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpen3D = (modelId: Model3DId, finishId?: FinishId) => {
    setActiveModelId(modelId);
    const meta = SHOWCASE_PRODUCTS.find((s) => s.modelId === modelId);
    setActiveFinishId(finishId ?? meta?.defaultFinish ?? 'obsidian');
    navigate('showcase');
  };

  const handleAddToBag = (product: ProductItem, finishId: FinishId) => {
    const finish = FINISHES[finishId] ?? FINISHES[product.finishes[0]];
    const key = `${product.id}__${finish.id}`;

    setBag((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        return prev.map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [
        ...prev,
        {
          key,
          productId: product.id,
          name: product.name,
          sku: product.sku,
          price: product.price,
          finishId: finish.id,
          finishName: finish.name,
          swatchHex: finish.swatchHex,
          quantity: 1,
          image: product.image,
          svgPlate: product.svgPlate,
        },
      ];
    });
    setToast(`Added ${product.name} (${finish.name})`);
  };

  const handleUpdateQty = (key: string, delta: number) => {
    setBag((prev) =>
      prev
        .map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (key: string) => {
    setBag((prev) => prev.filter((item) => item.key !== key));
  };

  const handleClearBag = () => {
    setBag([]);
  };

  const bagCount = bag.reduce((sum, item) => sum + item.quantity, 0);
  const isDark = activeRoute === 'showcase';

  return (
    <div
      className={`min-h-screen flex flex-col transition-colors duration-200 ${
        isDark ? 'bg-[#0E1014] text-[#F4F4F1]' : 'bg-[#F6F5F2] text-[#18181B]'
      }`}
    >
      <TopBar
        activeRoute={activeRoute}
        onNavigate={navigate}
        bagCount={bagCount}
        onOpenBag={() => setBagOpen(true)}
      />

      <div className="flex-1">
        {activeRoute === 'catalog' && (
          <CatalogView
            onSelectProduct={setSelectedProduct}
            onQuickAdd={handleAddToBag}
            onOpen3D={(id) => handleOpen3D(id)}
            onOpenCompare={() => navigate('compare')}
          />
        )}

        {activeRoute === 'showcase' && (
          <Showcase3DView
            activeModelId={activeModelId}
            activeFinishId={activeFinishId}
            onSelectModel={(id) => {
              setActiveModelId(id);
              const meta = SHOWCASE_PRODUCTS.find((s) => s.modelId === id);
              if (meta) setActiveFinishId(meta.defaultFinish);
            }}
            onSelectFinish={setActiveFinishId}
            onAddToBag={handleAddToBag}
            onOpenCatalog={() => navigate('catalog')}
          />
        )}

        {activeRoute === 'editorial' && (
          <EditorialView
            onSelectProduct={setSelectedProduct}
            onQuickAdd={handleAddToBag}
            onOpen3D={(id) => handleOpen3D(id)}
            onOpenCompare={() => navigate('compare')}
          />
        )}

        {activeRoute === 'compare' && (
          <CompareView onOpenTemplate={(route) => navigate(route)} />
        )}
      </div>

      {/* Restrained Footer */}
      <footer
        className={`border-t transition-colors duration-200 ${
          isDark
            ? 'border-white/10 bg-[#0E1014] text-[#8D93A0]'
            : 'border-black/8 bg-[#F6F5F2] text-[#6B6E75]'
        }`}
      >
        <div className="max-w-[1360px] mx-auto px-5 md:px-10 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-3">
            <span
              className={`font-serif text-sm font-medium ${
                isDark ? 'text-[#F4F4F1]' : 'text-[#18181B]'
              }`}
            >
              Forma
            </span>
            <span aria-hidden="true">·</span>
            <span>Adaptive E-Commerce Storefront Templates</span>
          </div>

          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => navigate('catalog')}
              className="hover:underline underline-offset-4 cursor-pointer"
            >
              Catalog
            </button>
            <button
              type="button"
              onClick={() => navigate('showcase')}
              className="hover:underline underline-offset-4 cursor-pointer"
            >
              3D Showcase
            </button>
            <button
              type="button"
              onClick={() => navigate('editorial')}
              className="hover:underline underline-offset-4 cursor-pointer"
            >
              Editorial
            </button>
            <button
              type="button"
              onClick={() => navigate('compare')}
              className="hover:underline underline-offset-4 cursor-pointer"
            >
              Compare
            </button>
          </div>
        </div>
      </footer>

      <ProductDrawer
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onAddToBag={handleAddToBag}
        onOpen3D={handleOpen3D}
      />

      <CartDrawer
        open={bagOpen}
        items={bag}
        onClose={() => setBagOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onClearBag={handleClearBag}
      />

      {/* Quiet Toast Notification */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-6 right-6 z-50 px-4 py-2.5 rounded-lg bg-[#18181B] text-[#F6F5F2] text-xs font-medium shadow-xl flex items-center gap-3 border border-white/10"
        >
          <span>{toast}</span>
          <button
            type="button"
            onClick={() => {
              setToast(null);
              setBagOpen(true);
            }}
            className="text-[#D4A85F] hover:underline underline-offset-2 cursor-pointer whitespace-nowrap"
          >
            View Bag
          </button>
        </div>
      )}
    </div>
  );
}
