import { useMemo, useState } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import {
  FINISHES,
  HERO_IMAGES,
  PRODUCTS,
  type FinishId,
  type Model3DId,
  type ProductItem,
} from '../data/storefront';
import { ProductPlate } from './ProductPlate';

interface CatalogViewProps {
  onSelectProduct: (product: ProductItem) => void;
  onQuickAdd: (product: ProductItem, finishId: FinishId) => void;
  onOpen3D: (modelId: Model3DId) => void;
  onOpenCompare: () => void;
}

type CategoryFilter = 'All' | ProductItem['category'];
type SortOrder = 'featured' | 'price-asc' | 'price-desc';

const CATEGORIES: CategoryFilter[] = [
  'All',
  'Lighting',
  'Audio',
  'Ceramics',
  'Desk',
  'Horology',
  'Fragrance',
];

export function CatalogView({
  onSelectProduct,
  onQuickAdd,
  onOpen3D,
  onOpenCompare,
}: CatalogViewProps) {
  const [category, setCategory] = useState<CategoryFilter>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortOrder, setSortOrder] = useState<SortOrder>('featured');

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let list = PRODUCTS.filter((item) => {
      const matchCat = category === 'All' || item.category === category;
      const matchSearch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.sku.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q);
      return matchCat && matchSearch;
    });

    if (sortOrder === 'price-asc') {
      list = [...list].sort((a, b) => a.price - b.price);
    } else if (sortOrder === 'price-desc') {
      list = [...list].sort((a, b) => b.price - a.price);
    }
    return list;
  }, [category, searchQuery, sortOrder]);

  return (
    <main className="bg-[#F6F5F2] text-[#18181B]">
      {/* Storefront Split Hero */}
      <section className="max-w-[1360px] mx-auto px-5 md:px-10 pt-10 md:pt-14 pb-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          <div className="lg:col-span-5 flex flex-col justify-between py-2">
            <div>
              <p className="text-xs text-[#5A5D64] mb-4">
                Template 01 · Multi-SKU Catalog Storefront
              </p>
              <h1 className="font-serif text-[clamp(2.35rem,4vw,3.65rem)] font-medium leading-[1.08] tracking-tight text-balance">
                Structured commerce for growing product catalogs.
              </h1>
              <p className="mt-5 text-[15px] leading-relaxed text-[#52545B] max-w-md">
                Built for merchants carrying dozens or hundreds of items. Fast
                category filtering, consistent studio framing, instant search,
                and frictionless quick-add keep shoppers moving straight to checkout.
              </p>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a
                href="#catalog-grid"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#1F4E46] text-white text-sm font-medium hover:bg-[#173D36] transition-colors whitespace-nowrap shrink-0"
              >
                Browse Collection
                <ArrowRight className="w-4 h-4" />
              </a>
              <button
                type="button"
                onClick={() => onOpen3D('headphones')}
                className="inline-flex items-center gap-1.5 py-2 text-sm font-medium text-[#18181B] underline underline-offset-4 decoration-black/25 hover:decoration-black transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Switch to 3D Showcase
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 overflow-hidden rounded-xl bg-[#EAE8E2]">
            <img
              src={HERO_IMAGES.catalogHero}
              alt="Minimalist homeware collection on pale limestone plinth"
              referrerPolicy="no-referrer"
              className="w-full h-full min-h-[300px] lg:min-h-[420px] max-h-[520px] object-cover"
            />
          </div>
        </div>

        {/* Full-width quiet structural summary row */}
        <div className="mt-10 pt-6 border-t border-black/8 grid grid-cols-2 md:grid-cols-4 gap-6 text-sm">
          <div>
            <p className="text-xs text-[#6B6E75] mb-1">Recommended Range</p>
            <p className="font-medium tabular-nums">25 – 500+ SKUs</p>
          </div>
          <div>
            <p className="text-xs text-[#6B6E75] mb-1">Discovery Pattern</p>
            <p className="font-medium">Filter, Search & Sort</p>
          </div>
          <div>
            <p className="text-xs text-[#6B6E75] mb-1">Card Aspect Ratio</p>
            <p className="font-medium tabular-nums">4:3 Uniform Grid</p>
          </div>
          <div>
            <p className="text-xs text-[#6B6E75] mb-1">3D Hand-Off</p>
            <p className="font-medium">Optional on Flagships</p>
          </div>
        </div>
      </section>

      {/* Featured Collection Grid */}
      <section
        id="catalog-grid"
        className="max-w-[1360px] mx-auto px-5 md:px-10 py-12 md:py-16 border-t border-black/8"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
          <div>
            <h2 className="font-serif text-2xl md:text-3xl font-medium tracking-tight">
              Studio Collection
            </h2>
            <p className="mt-1 text-sm text-[#5A5D64] tabular-nums">
              {filteredProducts.length}{' '}
              {filteredProducts.length === 1 ? 'object' : 'objects'} available
            </p>
          </div>

          {/* Search & Sort Controls */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-[#71747C] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search products or SKU"
                aria-label="Search products"
                className="w-56 sm:w-64 pl-9 pr-3 py-2 rounded-lg bg-white border border-black/10 text-sm text-[#18181B] placeholder:text-[#868991] focus:outline-none focus:border-[#1F4E46] transition-colors"
              />
            </div>

            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value as SortOrder)}
              aria-label="Sort products"
              className="px-3 py-2 rounded-lg bg-white border border-black/10 text-sm text-[#18181B] focus:outline-none focus:border-[#1F4E46] cursor-pointer"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-2 mb-8">
          {CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#18181B] text-[#F6F5F2]'
                    : 'bg-transparent text-[#5A5D64] hover:text-[#18181B] hover:bg-black/5'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {filteredProducts.length === 0 ? (
          <div className="py-20 text-center bg-white rounded-xl border border-black/6">
            <p className="text-base font-medium text-[#18181B]">
              No matching products found
            </p>
            <p className="mt-1 text-sm text-[#5A5D64]">
              Try clearing your search or selecting another category.
            </p>
            <button
              type="button"
              onClick={() => {
                setCategory('All');
                setSearchQuery('');
              }}
              className="mt-5 px-4 py-2 rounded-lg bg-[#18181B] text-white text-xs font-medium hover:bg-[#2F3036] transition-colors cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-7 gap-y-10">
            {filteredProducts.map((product) => {
              const defaultFinish = product.finishes[0];
              return (
                <article
                  key={product.id}
                  className="group flex flex-col"
                >
                  <button
                    type="button"
                    onClick={() => onSelectProduct(product)}
                    className="block w-full text-left overflow-hidden rounded-xl bg-[#ECEBE6] cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#1F4E46] focus-visible:outline-offset-2"
                  >
                    <ProductPlate product={product} />
                  </button>

                  <div className="pt-4 flex flex-col flex-1">
                    <div className="flex items-center justify-between gap-3 text-xs text-[#6B6E75]">
                      <span>
                        {product.category}
                        <span aria-hidden="true"> · </span>
                        <span className="font-mono">{product.sku}</span>
                      </span>
                      {product.has3D ? (
                        <button
                          type="button"
                          onClick={() => onOpen3D(product.has3D!)}
                          className="text-[#1F4E46] font-medium hover:underline underline-offset-2 cursor-pointer whitespace-nowrap shrink-0"
                        >
                          Inspect in 3D
                        </button>
                      ) : product.tag ? (
                        <span>{product.tag}</span>
                      ) : null}
                    </div>

                    <div className="mt-1.5 flex items-baseline justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => onSelectProduct(product)}
                        className="text-base font-semibold text-[#18181B] hover:text-[#1F4E46] transition-colors text-left cursor-pointer"
                      >
                        {product.name}
                      </button>
                      <span className="text-[15px] font-medium tabular-nums text-[#18181B] shrink-0">
                        ${product.price.toLocaleString()}
                      </span>
                    </div>

                    <p className="mt-1 text-sm text-[#5A5D64] leading-snug line-clamp-2 flex-1">
                      {product.summary}
                    </p>

                    <div className="mt-4 pt-3 border-t border-black/8 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-1.5">
                        {product.finishes.map((fid) => (
                          <span
                            key={fid}
                            title={FINISHES[fid].name}
                            className="w-3.5 h-3.5 rounded-full border border-black/15"
                            style={{ backgroundColor: FINISHES[fid].swatchHex }}
                          />
                        ))}
                        <span className="text-xs text-[#71747C] ml-1">
                          {product.finishes.length}{' '}
                          {product.finishes.length === 1 ? 'finish' : 'finishes'}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => onQuickAdd(product, defaultFinish)}
                        className="text-xs font-semibold text-[#18181B] hover:text-[#1F4E46] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        + Add to Bag
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Quiet Architecture Note / Footer Bridge */}
      <section className="max-w-[1360px] mx-auto px-5 md:px-10 py-14 border-t border-black/8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-xl">
            <p className="text-xs text-[#6B6E75] mb-2">When to pick another template</p>
            <h2 className="font-serif text-2xl font-medium tracking-tight">
              Selling only a few signature pieces?
            </h2>
            <p className="mt-2 text-sm text-[#5A5D64] leading-relaxed">
              Customers with three to five flagship items convert better on the
              3D Showcase template, where shoppers rotate every angle and inspect
              finishes and internal engineering up close.
            </p>
          </div>
          <div className="flex items-center gap-4 shrink-0">
            <button
              type="button"
              onClick={() => onOpen3D('headphones')}
              className="px-4 py-2.5 rounded-lg bg-[#18181B] text-[#F6F5F2] text-sm font-medium hover:bg-[#2E2F34] transition-colors whitespace-nowrap cursor-pointer"
            >
              Preview 3D Showcase
            </button>
            <button
              type="button"
              onClick={onOpenCompare}
              className="py-2 text-sm font-medium text-[#18181B] underline underline-offset-4 decoration-black/25 hover:decoration-black transition-colors whitespace-nowrap cursor-pointer"
            >
              Compare All
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}
