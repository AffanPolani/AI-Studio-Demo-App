import { useEffect, useState } from 'react';
import { Box, X } from 'lucide-react';
import {
  FINISHES,
  type FinishId,
  type Model3DId,
  type ProductItem,
} from '../data/storefront';
import { ProductPlate } from './ProductPlate';

interface ProductDrawerProps {
  product: ProductItem | null;
  onClose: () => void;
  onAddToBag: (product: ProductItem, finishId: FinishId) => void;
  onOpen3D: (modelId: Model3DId, finishId: FinishId) => void;
}

export function ProductDrawer({
  product,
  onClose,
  onAddToBag,
  onOpen3D,
}: ProductDrawerProps) {
  const [selectedFinish, setSelectedFinish] = useState<FinishId>('obsidian');

  useEffect(() => {
    if (product) {
      setSelectedFinish(product.finishes[0]);
    }
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [product, onClose]);

  if (!product) return null;

  const finish = FINISHES[selectedFinish] ?? FINISHES[product.finishes[0]];

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/45"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-[#FAF9F6] text-[#18181B] h-full overflow-y-auto flex flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 bg-[#FAF9F6] border-b border-black/8">
          <span className="text-xs font-mono text-[#6B6E75]">
            {product.category} · {product.sku}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close product details"
            className="p-1.5 rounded-lg text-[#5A5D64] hover:text-[#18181B] hover:bg-black/5 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-6 flex-1">
          <div className="rounded-xl overflow-hidden bg-[#ECEBE6]">
            <ProductPlate product={product} aspectClass="aspect-[4/3]" />
          </div>

          <div className="flex items-start justify-between gap-4">
            <h2
              id="pdp-title"
              className="font-serif text-2xl md:text-3xl font-medium tracking-tight"
            >
              {product.name}
            </h2>
            <span className="text-xl font-medium tabular-nums shrink-0">
              ${product.price.toLocaleString()}
            </span>
          </div>

          <p className="text-sm leading-relaxed text-[#4F5259]">{product.story}</p>

          {/* Finish Swatches */}
          <div className="pt-4 border-t border-black/8">
            <p className="text-xs text-[#6B6E75] mb-3">
              Finish: <span className="text-[#18181B] font-medium">{finish.name}</span>
            </p>
            <div className="flex items-center gap-3">
              {product.finishes.map((fid) => {
                const active = fid === selectedFinish;
                return (
                  <button
                    key={fid}
                    type="button"
                    aria-label={FINISHES[fid].name}
                    title={FINISHES[fid].name}
                    onClick={() => setSelectedFinish(fid)}
                    className={`w-8 h-8 rounded-full transition-transform cursor-pointer ${
                      active
                        ? 'ring-2 ring-[#1F4E46] ring-offset-2 ring-offset-[#FAF9F6] scale-105'
                        : 'opacity-80 hover:opacity-100'
                    }`}
                    style={{ backgroundColor: FINISHES[fid].swatchHex }}
                  />
                );
              })}
            </div>
          </div>

          {/* Specifications Table */}
          <div className="pt-4 border-t border-black/8">
            <p className="text-xs text-[#6B6E75] mb-3">Specifications</p>
            <dl className="divide-y divide-black/6">
              {product.specs.map((spec) => (
                <div
                  key={spec.label}
                  className="py-2.5 flex items-center justify-between text-sm"
                >
                  <dt className="text-[#5A5D64]">{spec.label}</dt>
                  <dd className="font-mono tabular-nums text-[#18181B]">
                    {spec.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        {/* Sticky Purchase Module */}
        <div className="sticky bottom-0 p-6 bg-[#FAF9F6] border-t border-black/10 space-y-2.5">
          <button
            type="button"
            onClick={() => {
              onAddToBag(product, selectedFinish);
              onClose();
            }}
            className="w-full py-3 rounded-lg bg-[#18181B] text-[#FAF9F6] text-sm font-medium hover:bg-[#2E2F34] transition-colors cursor-pointer"
          >
            Add to Bag — ${product.price.toLocaleString()}
          </button>

          {product.has3D && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpen3D(product.has3D!, selectedFinish);
              }}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-lg border border-black/15 text-sm font-medium text-[#18181B] hover:bg-black/5 transition-colors cursor-pointer"
            >
              <Box className="w-4 h-4 text-[#1F4E46]" />
              Inspect in 3D Studio
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
