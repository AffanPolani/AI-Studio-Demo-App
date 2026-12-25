import { useState } from 'react';
import { Package } from 'lucide-react';
import type { ProductItem } from '../data/storefront';

interface ProductPlateProps {
  product: Pick<ProductItem, 'name' | 'image' | 'svgPlate' | 'category'>;
  className?: string;
  aspectClass?: string;
}

export function ProductPlate({
  product,
  className = '',
  aspectClass = 'aspect-[4/3]',
}: ProductPlateProps) {
  const [imgError, setImgError] = useState(false);

  if (product.svgPlate === 'watch') {
    return (
      <div
        className={`relative w-full overflow-hidden bg-[#ECEBE6] flex items-center justify-center ${aspectClass} ${className}`}
      >
        <svg
          viewBox="0 0 400 300"
          className="w-full h-full"
          role="img"
          aria-label={product.name}
        >
          <defs>
            <radialGradient id="studioWatchBg" cx="50%" cy="46%" r="58%">
              <stop offset="0%" stopColor="#F6F5F1" />
              <stop offset="100%" stopColor="#E4E2DB" />
            </radialGradient>
            <linearGradient id="watchSteel" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#F0F2F5" />
              <stop offset="48%" stopColor="#B8BEC8" />
              <stop offset="100%" stopColor="#6D7480" />
            </linearGradient>
            <radialGradient id="watchDial" cx="42%" cy="38%" r="65%">
              <stop offset="0%" stopColor="#262B34" />
              <stop offset="100%" stopColor="#12151A" />
            </radialGradient>
            <radialGradient id="watchShadow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="rgba(0,0,0,0.22)" />
              <stop offset="100%" stopColor="rgba(0,0,0,0)" />
            </radialGradient>
          </defs>
          <rect width="400" height="300" fill="url(#studioWatchBg)" />
          <ellipse cx="200" cy="256" rx="82" ry="12" fill="url(#watchShadow)" />

          {/* Leather strap */}
          <rect x="168" y="34" width="64" height="62" rx="8" fill="#23252A" />
          <rect x="168" y="204" width="64" height="62" rx="8" fill="#23252A" />
          <line x1="175" y1="42" x2="175" y2="88" stroke="#3C4048" strokeWidth="1.5" strokeDasharray="4 4" />
          <line x1="225" y1="42" x2="225" y2="88" stroke="#3C4048" strokeWidth="1.5" strokeDasharray="4 4" />
          <line x1="175" y1="212" x2="175" y2="258" stroke="#3C4048" strokeWidth="1.5" strokeDasharray="4 4" />
          <line x1="225" y1="212" x2="225" y2="258" stroke="#3C4048" strokeWidth="1.5" strokeDasharray="4 4" />

          {/* Lugs */}
          <path d="M161 72 L176 72 L174 102 L156 102 Z" fill="url(#watchSteel)" />
          <path d="M239 72 L224 72 L226 102 L244 102 Z" fill="url(#watchSteel)" />
          <path d="M161 228 L176 228 L174 198 L156 198 Z" fill="url(#watchSteel)" />
          <path d="M239 228 L224 228 L226 198 L244 198 Z" fill="url(#watchSteel)" />

          {/* Crown & Pushers */}
          <rect x="267" y="140" width="12" height="20" rx="2.5" fill="url(#watchSteel)" />
          <rect x="260" y="114" width="10" height="12" rx="2" transform="rotate(-20 265 120)" fill="url(#watchSteel)" />
          <rect x="260" y="174" width="10" height="12" rx="2" transform="rotate(20 265 180)" fill="url(#watchSteel)" />

          {/* Case & Bezel */}
          <circle cx="200" cy="150" r="71" fill="url(#watchSteel)" />
          <circle cx="200" cy="150" r="64" fill="#0F1115" />
          <circle cx="200" cy="150" r="61" fill="url(#watchDial)" />

          {/* Indices */}
          {Array.from({ length: 12 }).map((_, i) => {
            const rad = ((i * 30 - 90) * Math.PI) / 180;
            const x1 = 200 + Math.cos(rad) * 48;
            const y1 = 150 + Math.sin(rad) * 48;
            const x2 = 200 + Math.cos(rad) * 56;
            const y2 = 150 + Math.sin(rad) * 56;
            return (
              <line
                key={i}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={i === 0 ? '#D4A85F' : '#EAE6DC'}
                strokeWidth={i % 3 === 0 ? 3 : 1.6}
                strokeLinecap="round"
              />
            );
          })}

          {/* Sub-dials */}
          <circle cx="174" cy="151" r="14" fill="rgba(0,0,0,0.28)" stroke="rgba(255,255,255,0.18)" strokeWidth="1" />
          <circle cx="226" cy="151" r="14" fill="rgba(0,0,0,0.28)" stroke="rgba(255,255,255,0.18)" strokeWidth="1" />

          {/* Brand Text */}
          <text
            x="200"
            y="129"
            textAnchor="middle"
            fill="#EAE6DC"
            fontSize="9"
            fontFamily="Fraunces, Georgia, serif"
            letterSpacing="1.6"
          >
            FORMA
          </text>
          <rect x="195" y="182" width="10" height="8" rx="1" fill="#EAE6DC" />

          {/* Hands */}
          <line x1="200" y1="150" x2="179" y2="132" stroke="#F4F2EC" strokeWidth="3.2" strokeLinecap="round" />
          <line x1="200" y1="150" x2="233" y2="122" stroke="#F4F2EC" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="200" y1="162" x2="200" y2="104" stroke="#D4A85F" strokeWidth="1.2" strokeLinecap="round" />
          <circle cx="200" cy="150" r="3.6" fill="#D4A85F" />

          {/* Subtle glass reflection sweep */}
          <path d="M148 122 A58 58 0 0 1 232 104 L168 192 A58 58 0 0 1 148 122 Z" fill="rgba(255,255,255,0.045)" />
        </svg>
      </div>
    );
  }

  if (product.svgPlate === 'flacon') {
    return (
      <div
        className={`relative w-full overflow-hidden bg-[#ECEBE6] flex items-center justify-center ${aspectClass} ${className}`}
      >
        <svg
          viewBox="0 0 400 300"
          className="w-full h-full"
          role="img"
          aria-label={product.name}
        >
          <defs>
            <radialGradient id="studioFlaconBg" cx="50%" cy="46%" r="58%">
              <stop offset="0%" stopColor="#F6F5F1" />
              <stop offset="100%" stopColor="#E4E2DB" />
            </radialGradient>
            <linearGradient id="brassCap" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#9A783F" />
              <stop offset="32%" stopColor="#DFBA76" />
              <stop offset="68%" stopColor="#C49A52" />
              <stop offset="100%" stopColor="#7C5F2E" />
            </linearGradient>
            <linearGradient id="flaconGlass" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#CFD6D5" />
              <stop offset="18%" stopColor="#F5F7F6" />
              <stop offset="82%" stopColor="#E8ECEB" />
              <stop offset="100%" stopColor="#BEC6C4" />
            </linearGradient>
            <linearGradient id="flaconEssence" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#C78A40" stopOpacity="0.88" />
              <stop offset="100%" stopColor="#85511E" stopOpacity="0.92" />
            </linearGradient>
            <radialGradient id="flaconShadow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="rgba(0,0,0,0.2)" />
              <stop offset="100%" stopColor="rgba(0,0,0,0)" />
            </radialGradient>
          </defs>
          <rect width="400" height="300" fill="url(#studioFlaconBg)" />
          <ellipse cx="200" cy="256" rx="76" ry="11" fill="url(#flaconShadow)" />

          {/* Machined Brass Cap */}
          <rect x="174" y="42" width="52" height="50" rx="5" fill="url(#brassCap)" />
          <line x1="174" y1="84" x2="226" y2="84" stroke="rgba(255,255,255,0.45)" strokeWidth="1.2" />

          {/* Neck Collar */}
          <rect x="180" y="92" width="40" height="14" rx="2" fill="url(#brassCap)" opacity="0.9" />

          {/* Fluted Glass Bottle Body */}
          <path
            d="M180 106 L220 106 L252 126 Q262 132 262 146 L262 240 Q262 252 248 252 L152 252 Q138 252 138 240 L138 146 Q138 132 148 126 Z"
            fill="url(#flaconGlass)"
            stroke="rgba(24,24,27,0.12)"
            strokeWidth="1"
          />

          {/* Inner Essence Volume */}
          <rect x="148" y="138" width="104" height="96" rx="6" fill="url(#flaconEssence)" />

          {/* Fluted Vertical Ribs */}
          {[148, 158, 242, 252].map((x) => (
            <line
              key={x}
              x1={x}
              y1="132"
              x2={x}
              y2="244"
              stroke="rgba(255,255,255,0.48)"
              strokeWidth="2"
            />
          ))}

          {/* Heavy Base Glass Refraction */}
          <rect x="140" y="234" width="120" height="17" rx="4" fill="rgba(255,255,255,0.55)" />

          {/* Minimalist Paper Label */}
          <rect x="160" y="148" width="80" height="72" rx="1" fill="#F4F1EA" stroke="rgba(24,24,27,0.14)" strokeWidth="0.8" />
          <text
            x="200"
            y="165"
            textAnchor="middle"
            fill="#78716C"
            fontSize="6"
            fontFamily="JetBrains Mono, monospace"
            letterSpacing="1.1"
          >
            FORMA
          </text>
          <text
            x="200"
            y="186"
            textAnchor="middle"
            fill="#18181B"
            fontSize="12.5"
            fontFamily="Fraunces, Georgia, serif"
          >
            Nocturne
          </text>
          <line x1="184" y1="194" x2="216" y2="194" stroke="rgba(24,24,27,0.22)" strokeWidth="0.8" />
          <text
            x="200"
            y="207"
            textAnchor="middle"
            fill="#57534E"
            fontSize="6"
            fontFamily="Plus Jakarta Sans, sans-serif"
          >
            Extrait · 100 ml
          </text>
        </svg>
      </div>
    );
  }

  if (!product.image || imgError) {
    return (
      <div
        className={`relative w-full overflow-hidden bg-[#ECEBE6] flex flex-col items-center justify-center gap-2 text-[#6B6E75] ${aspectClass} ${className}`}
      >
        <Package className="w-7 h-7 opacity-50" />
        <span className="text-xs font-medium">{product.name}</span>
      </div>
    );
  }

  return (
    <div className={`relative w-full overflow-hidden bg-[#ECEBE6] ${aspectClass} ${className}`}>
      <img
        src={product.image}
        alt={product.name}
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
      />
    </div>
  );
}
