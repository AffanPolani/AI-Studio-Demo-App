import type { TemplateRoute } from '../data/storefront';

interface TopBarProps {
  activeRoute: TemplateRoute;
  onNavigate: (route: TemplateRoute) => void;
  bagCount: number;
  onOpenBag: () => void;
}

const NAV_LINKS: Array<{ id: TemplateRoute; label: string }> = [
  { id: 'catalog', label: 'Catalog' },
  { id: 'showcase', label: '3D Showcase' },
  { id: 'editorial', label: 'Editorial' },
  { id: 'compare', label: 'Compare' },
];

export function TopBar({
  activeRoute,
  onNavigate,
  bagCount,
  onOpenBag,
}: TopBarProps) {
  const isDark = activeRoute === 'showcase';

  return (
    <header
      className={`sticky top-0 z-40 h-16 border-b transition-colors duration-200 ${
        isDark
          ? 'bg-[#0E1014] border-white/10 text-[#F4F4F1]'
          : 'bg-[#F6F5F2] border-black/8 text-[#18181B]'
      }`}
    >
      <div className="max-w-[1360px] mx-auto h-full px-5 md:px-10 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('catalog')}
          className="font-serif text-xl font-medium tracking-tight whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1F4E46]"
        >
          Forma
        </button>

        {/* Zone 2: 4 clean single-line navigation links */}
        <nav
          aria-label="Storefront templates"
          className="flex items-center gap-5 md:gap-7 overflow-x-auto no-scrollbar"
        >
          {NAV_LINKS.map((link) => {
            const active = activeRoute === link.id;
            return (
              <button
                key={link.id}
                type="button"
                onClick={() => onNavigate(link.id)}
                className={`relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  isDark
                    ? active
                      ? 'text-white'
                      : 'text-[#9DA3AE] hover:text-white'
                    : active
                    ? 'text-[#18181B]'
                    : 'text-[#5A5D64] hover:text-[#18181B]'
                }`}
              >
                {link.label}
                {active && (
                  <span
                    className={`absolute left-0 right-0 -bottom-[2px] h-[1.5px] ${
                      isDark ? 'bg-[#D4A85F]' : 'bg-[#1F4E46]'
                    }`}
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <button
          type="button"
          onClick={onOpenBag}
          className={`px-4 py-2 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer tabular-nums ${
            isDark
              ? 'bg-[#D4A85F] text-[#0E1014] hover:bg-[#DFB977]'
              : 'bg-[#18181B] text-[#F6F5F2] hover:bg-[#2E2F34]'
          }`}
        >
          {bagCount > 0 ? `Bag (${bagCount})` : 'Bag'}
        </button>
      </div>
    </header>
  );
}
