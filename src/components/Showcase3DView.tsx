import { ArrowRight } from 'lucide-react';
import {
  FINISHES,
  PRODUCTS,
  SHOWCASE_PRODUCTS,
  type FinishId,
  type Model3DId,
  type ProductItem,
} from '../data/storefront';
import { StudioViewer3D } from './StudioViewer3D';

interface Showcase3DViewProps {
  activeModelId: Model3DId;
  activeFinishId: FinishId;
  onSelectModel: (id: Model3DId) => void;
  onSelectFinish: (id: FinishId) => void;
  onAddToBag: (product: ProductItem, finishId: FinishId) => void;
  onOpenCatalog: () => void;
}

export function Showcase3DView({
  activeModelId,
  activeFinishId,
  onSelectModel,
  onSelectFinish,
  onAddToBag,
  onOpenCatalog,
}: Showcase3DViewProps) {
  const showcaseMeta =
    SHOWCASE_PRODUCTS.find((s) => s.modelId === activeModelId) ?? SHOWCASE_PRODUCTS[0];
  const product = PRODUCTS.find((p) => p.id === showcaseMeta.productId) ?? PRODUCTS[1];
  const finish = FINISHES[activeFinishId];

  return (
    <main className="bg-[#0E1014] text-[#F4F4F1]">
      {/* Unobstructed Full-Viewport Interactive 3D Stage */}
      <StudioViewer3D
        activeModelId={activeModelId}
        activeFinishId={activeFinishId}
        onSelectModel={onSelectModel}
        onSelectFinish={onSelectFinish}
      />

      {/* Contiguous Purchase Module directly below the 3D Stage */}
      <section className="border-t border-white/10 bg-[#12151B]">
        <div className="max-w-[1360px] mx-auto px-5 md:px-10 py-10 md:py-12">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="max-w-xl">
              <p className="text-xs text-[#9DA3AE] mb-1.5">
                Template 02 · Immersive 3D Flagship
                <span aria-hidden="true"> · </span>
                <span className="font-mono">{product.sku}</span>
              </p>
              <h2 className="font-serif text-3xl font-medium tracking-tight">
                {product.name}
              </h2>
              <p className="mt-2.5 text-sm md:text-[15px] text-[#AEB4C0] leading-relaxed">
                {product.story}
              </p>
              <p className="mt-3 text-xs text-[#D4A85F]">
                Exploded layers: {showcaseMeta.explodedHint}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row items-start sm:items-center lg:items-end xl:items-center gap-6 shrink-0">
              <div className="sm:text-left lg:text-right">
                <p className="text-xs text-[#8D93A0]">Selected finish</p>
                <p className="text-sm font-medium text-white flex items-center gap-2 mt-0.5 lg:justify-end">
                  <span
                    className="w-3 h-3 rounded-full border border-white/25 inline-block"
                    style={{ backgroundColor: finish.swatchHex }}
                  />
                  {finish.name}
                </p>
              </div>

              <div className="flex items-center gap-5">
                <span className="text-2xl font-medium tabular-nums">
                  ${product.price.toLocaleString()}
                </span>
                <button
                  type="button"
                  onClick={() => onAddToBag(product, activeFinishId)}
                  className="px-6 py-3 rounded-lg bg-[#D4A85F] text-[#0E1014] text-sm font-semibold hover:bg-[#DFB977] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Add to Bag
                </button>
              </div>
            </div>
          </div>

          {/* Specifications Strip */}
          <div className="mt-10 pt-8 border-t border-white/8 grid grid-cols-2 md:grid-cols-4 gap-6">
            {product.specs.map((spec) => (
              <div key={spec.label}>
                <p className="text-xs text-[#8D93A0] mb-1">{spec.label}</p>
                <p className="text-sm font-mono tabular-nums text-[#EFECE4]">
                  {spec.value}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Flagship Lineup Selector */}
      <section className="max-w-[1360px] mx-auto px-5 md:px-10 py-14 border-t border-white/8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h3 className="font-serif text-2xl font-medium tracking-tight">
              Flagship Lineup
            </h3>
            <p className="mt-1 text-sm text-[#9DA3AE]">
              Designed for stores selling 1–5 hero pieces with high-consideration materials.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenCatalog}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#D4A85F] hover:text-[#E5C181] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Compare with Multi-SKU Catalog
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {SHOWCASE_PRODUCTS.map((item, idx) => {
            const p = PRODUCTS.find((prod) => prod.id === item.productId)!;
            const isSelected = item.modelId === activeModelId;
            return (
              <button
                key={item.modelId}
                type="button"
                onClick={() => {
                  onSelectModel(item.modelId);
                  onSelectFinish(item.defaultFinish);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className={`text-left p-6 rounded-xl border transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-[#171B22] border-[#D4A85F]/70'
                    : 'bg-[#13161C] border-white/10 hover:border-white/25'
                }`}
              >
                <div className="flex items-center justify-between text-xs text-[#8D93A0] mb-3">
                  <span className="font-mono">0{idx + 1}. {p.category}</span>
                  <span className="tabular-nums font-mono text-[#D4A85F]">
                    ${p.price.toLocaleString()}
                  </span>
                </div>
                <p className="text-lg font-medium text-[#F4F4F1]">{p.name}</p>
                <p className="mt-1.5 text-sm text-[#9DA3AE] leading-relaxed">
                  {item.tagline}
                </p>
                <p className="mt-4 text-xs font-medium text-[#D4A85F]">
                  {isSelected ? 'Currently loaded in stage' : 'Load in 3D stage'}
                </p>
              </button>
            );
          })}
        </div>
      </section>
    </main>
  );
}
