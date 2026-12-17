import { useEffect, useState } from 'react';

function ArchitecturalIllustration({ visualKey }) {
  if (visualKey === 'bed') {
    return (
      <svg viewBox="0 0 320 240" className="w-full h-full" aria-hidden="true">
        <rect width="320" height="240" fill="#ECEFF3" />
        <ellipse cx="160" cy="196" rx="108" ry="10" fill="#D5DCE4" />
        <rect x="52" y="76" width="16" height="114" rx="2" fill="#8D6E52" />
        <rect x="68" y="138" width="196" height="32" rx="4" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
        <rect x="68" y="162" width="200" height="16" rx="2" fill="#A18063" />
        <rect x="256" y="162" width="12" height="28" rx="1" fill="#8D6E52" />
        <rect x="74" y="124" width="44" height="16" rx="4" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.5" />
        <text x="160" y="216" textAnchor="middle" fill="#64748B" fontSize="11" fontFamily="sans-serif" fontWeight="600">Solid Oak Bed Frame</text>
      </svg>
    );
  }

  if (visualKey === 'sofa') {
    return (
      <svg viewBox="0 0 320 240" className="w-full h-full" aria-hidden="true">
        <rect width="320" height="240" fill="#ECEFF3" />
        <ellipse cx="160" cy="196" rx="106" ry="10" fill="#D5DCE4" />
        <rect x="56" y="96" width="208" height="44" rx="6" fill="#475569" />
        <rect x="44" y="114" width="22" height="58" rx="4" fill="#334155" />
        <rect x="254" y="114" width="22" height="58" rx="4" fill="#334155" />
        <rect x="66" y="136" width="188" height="34" rx="4" fill="#64748B" />
        <rect x="68" y="172" width="8" height="18" fill="#8D6E52" />
        <rect x="244" y="172" width="8" height="18" fill="#8D6E52" />
        <text x="160" y="216" textAnchor="middle" fill="#64748B" fontSize="11" fontFamily="sans-serif" fontWeight="600">Upholstered Lounge Sofa</text>
      </svg>
    );
  }

  if (visualKey === 'dining') {
    return (
      <svg viewBox="0 0 320 240" className="w-full h-full" aria-hidden="true">
        <rect width="320" height="240" fill="#ECEFF3" />
        <ellipse cx="160" cy="196" rx="102" ry="10" fill="#D5DCE4" />
        <rect x="78" y="112" width="164" height="10" rx="2" fill="#8D6E52" />
        <rect x="92" y="122" width="8" height="68" fill="#6E533B" />
        <rect x="220" y="122" width="8" height="68" fill="#6E533B" />
        <rect x="52" y="96" width="8" height="94" rx="2" fill="#334155" />
        <rect x="52" y="138" width="32" height="7" rx="2" fill="#475569" />
        <rect x="76" y="145" width="6" height="45" fill="#334155" />
        <rect x="260" y="96" width="8" height="94" rx="2" fill="#334155" />
        <rect x="236" y="138" width="32" height="7" rx="2" fill="#475569" />
        <rect x="238" y="145" width="6" height="45" fill="#334155" />
        <text x="160" y="216" textAnchor="middle" fill="#64748B" fontSize="11" fontFamily="sans-serif" fontWeight="600">Solid Wood Dining Set</text>
      </svg>
    );
  }

  if (visualKey === 'wardrobe') {
    return (
      <svg viewBox="0 0 320 240" className="w-full h-full" aria-hidden="true">
        <rect width="320" height="240" fill="#ECEFF3" />
        <ellipse cx="160" cy="198" rx="84" ry="8" fill="#D5DCE4" />
        <rect x="92" y="48" width="136" height="142" rx="4" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="2" />
        <line x1="160" y1="48" x2="160" y2="190" stroke="#CBD5E1" strokeWidth="2" />
        <rect x="148" y="108" width="4" height="24" rx="1" fill="#64748B" />
        <rect x="168" y="108" width="4" height="24" rx="1" fill="#64748B" />
        <rect x="92" y="160" width="136" height="30" fill="#F1F5F9" stroke="#CBD5E1" strokeWidth="1.5" />
        <rect x="146" y="172" width="28" height="4" rx="2" fill="#64748B" />
        <text x="160" y="218" textAnchor="middle" fill="#64748B" fontSize="11" fontFamily="sans-serif" fontWeight="600">2-Door Storage Wardrobe</text>
      </svg>
    );
  }

  if (visualKey === 'desk') {
    return (
      <svg viewBox="0 0 320 240" className="w-full h-full" aria-hidden="true">
        <rect width="320" height="240" fill="#ECEFF3" />
        <ellipse cx="160" cy="196" rx="92" ry="10" fill="#D5DCE4" />
        <rect x="64" y="108" width="192" height="10" rx="2" fill="#8D6E52" />
        <rect x="76" y="118" width="8" height="72" fill="#27272A" />
        <rect x="236" y="118" width="8" height="72" fill="#27272A" />
        <rect x="84" y="136" width="152" height="4" fill="#3F3F46" />
        <rect x="122" y="60" width="76" height="40" rx="3" fill="#18181B" />
        <rect x="126" y="64" width="68" height="32" rx="1" fill="#F8FAFC" />
        <rect x="154" y="100" width="12" height="8" fill="#52525B" />
        <rect x="132" y="128" width="56" height="36" rx="6" fill="#334155" />
        <rect x="128" y="164" width="64" height="8" rx="4" fill="#1E293B" />
        <rect x="157" y="172" width="6" height="20" fill="#52525B" />
        <line x1="138" y1="194" x2="182" y2="194" stroke="#3F3F46" strokeWidth="4" strokeLinecap="round" />
      </svg>
    );
  }

  if (visualKey === 'fridge') {
    return (
      <svg viewBox="0 0 320 240" className="w-full h-full" aria-hidden="true">
        <rect width="320" height="240" fill="#ECEFF3" />
        <ellipse cx="160" cy="202" rx="68" ry="8" fill="#D5DCE4" />
        <rect x="112" y="42" width="96" height="154" rx="6" fill="#E2E8F0" stroke="#64748B" strokeWidth="2" />
        <line x1="112" y1="96" x2="208" y2="96" stroke="#64748B" strokeWidth="2" />
        <rect x="192" y="60" width="5" height="24" rx="2" fill="#334155" />
        <rect x="192" y="112" width="5" height="40" rx="2" fill="#334155" />
        <text x="160" y="220" textAnchor="middle" fill="#64748B" fontSize="11" fontFamily="sans-serif" fontWeight="600">Frost-Free Double Door Fridge</text>
      </svg>
    );
  }

  if (visualKey === 'washer') {
    return (
      <svg viewBox="0 0 320 240" className="w-full h-full" aria-hidden="true">
        <rect width="320" height="240" fill="#ECEFF3" />
        <ellipse cx="160" cy="202" rx="74" ry="8" fill="#D5DCE4" />
        <rect x="98" y="50" width="124" height="146" rx="6" fill="#FFFFFF" stroke="#64748B" strokeWidth="2" />
        <rect x="98" y="50" width="124" height="26" rx="4" fill="#E2E8F0" />
        <circle cx="160" cy="134" r="36" fill="#CBD5E1" stroke="#475569" strokeWidth="2.5" />
        <circle cx="160" cy="134" r="24" fill="#E0F2FE" />
        <text x="160" y="220" textAnchor="middle" fill="#64748B" fontSize="11" fontFamily="sans-serif" fontWeight="600">7kg Front Load Washer</text>
      </svg>
    );
  }

  if (visualKey === 'tv') {
    return (
      <svg viewBox="0 0 320 240" className="w-full h-full" aria-hidden="true">
        <rect width="320" height="240" fill="#ECEFF3" />
        <rect x="64" y="56" width="192" height="112" rx="5" fill="#18181B" />
        <rect x="72" y="64" width="176" height="96" rx="2" fill="#334155" />
        <path d="M140 168 L130 190 L190 190 L180 168 Z" fill="#475569" />
        <text x="160" y="216" textAnchor="middle" fill="#64748B" fontSize="11" fontFamily="sans-serif" fontWeight="600">4K UHD Smart TV</text>
      </svg>
    );
  }

  if (visualKey === 'ac') {
    return (
      <svg viewBox="0 0 320 240" className="w-full h-full" aria-hidden="true">
        <rect width="320" height="240" fill="#ECEFF3" />
        <rect x="44" y="56" width="232" height="62" rx="8" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
        <line x1="60" y1="98" x2="260" y2="98" stroke="#94A3B8" strokeWidth="2" />
        <rect x="224" y="72" width="32" height="12" rx="2" fill="#0F172A" />
        <text x="240" y="81" textAnchor="middle" fill="#38BDF8" fontSize="8" fontFamily="monospace">22°C</text>
        <path d="M90 132 C100 148, 92 162, 102 178" fill="none" stroke="#94A3B8" strokeWidth="2" strokeLinecap="round" strokeDasharray="4 5" />
        <path d="M160 132 C170 148, 162 162, 172 178" fill="none" stroke="#94A3B8" strokeWidth="2" strokeLinecap="round" strokeDasharray="4 5" />
        <path d="M230 132 C240 148, 232 162, 242 178" fill="none" stroke="#94A3B8" strokeWidth="2" strokeLinecap="round" strokeDasharray="4 5" />
        <text x="160" y="208" textAnchor="middle" fill="#64748B" fontSize="11" fontFamily="sans-serif" fontWeight="600">5-Star Inverter Split Unit</text>
      </svg>
    );
  }

  if (visualKey === 'combo') {
    return (
      <svg viewBox="0 0 320 240" className="w-full h-full" aria-hidden="true">
        <rect width="320" height="240" fill="#ECEFF3" />
        <ellipse cx="160" cy="194" rx="112" ry="10" fill="#D5DCE4" />
        <rect x="48" y="128" width="96" height="48" rx="4" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="2" />
        <rect x="48" y="108" width="12" height="78" rx="2" fill="#8D6E52" />
        <rect x="64" y="118" width="28" height="10" rx="2" fill="#E2E8F0" />
        <rect x="164" y="72" width="46" height="114" rx="4" fill="#CBD5E1" stroke="#64748B" strokeWidth="2" />
        <line x1="164" y1="112" x2="210" y2="112" stroke="#64748B" strokeWidth="2" />
        <rect x="224" y="124" width="52" height="62" rx="4" fill="#F8FAFC" stroke="#64748B" strokeWidth="2" />
        <circle cx="250" cy="158" r="14" fill="#E2E8F0" stroke="#475569" strokeWidth="2" />
        <text x="160" y="216" textAnchor="middle" fill="#475569" fontSize="11" fontFamily="sans-serif" fontWeight="600">4-Piece Apartment Bundle</text>
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 320 240" className="w-full h-full" aria-hidden="true">
      <rect width="320" height="240" fill="#ECEFF3" />
      <rect x="76" y="56" width="168" height="128" rx="6" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
      <text x="160" y="124" textAnchor="middle" fill="#64748B" fontSize="12" fontFamily="sans-serif" fontWeight="600">RentEase Studio</text>
    </svg>
  );
}

export function ProductVisual({ imageUrl, visualKey, name, className = '' }) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [imageUrl]);

  if (imageUrl && !imgFailed) {
    return (
      <img
        src={imageUrl}
        alt={name}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className={`w-full h-full object-cover ${className}`}
      />
    );
  }

  return (
    <div className={`w-full h-full ${className}`}>
      <ArchitecturalIllustration visualKey={visualKey} />
    </div>
  );
}
