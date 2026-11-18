
'use client';

import Image from 'next/image';
import { useBranding } from '@/components/BrandingThemeProvider';
import { BRANDING_CONFIG } from '@/config/branding';
import { PlatformLogo } from '@/components/common/PlatformLogo';

interface LandingFooterProps {
  brandName?: string;
  logoSrc?: string;
  supportEmail?: string;
  supportEmail2?: string;
  domain?: string;
  tradeLicense?: string;
  tinNumber?: string;
}

export function LandingFooter({
  brandName,
  logoSrc,
  supportEmail,
  supportEmail2,
  domain,
  tradeLicense = '7734985022604646',
  tinNumber = '818376774926'
}: LandingFooterProps) {
  const { brandingName, logoUrl } = useBranding();
  const currentYear = new Date().getFullYear();

  const finalBrandName = brandName || brandingName || BRANDING_CONFIG.defaultName;
  const finalLogoSrc = logoSrc || logoUrl || BRANDING_CONFIG.defaultLogo;
  const finalDomain = domain || finalBrandName.toLowerCase().replace(/\s+/g, '') + '.com';
  const finalSupportEmail = supportEmail || 'nizappai@gmail.com';
  const finalSupportEmail2 = supportEmail2 || 'support@nizappai.com';

  return (
    <>
      <footer className="relative bg-white border-t border-[#E8E8E6] pt-16 pb-12 overflow-hidden z-10 text-sans text-left">

        {/* Subtle Premium Blueprint Cross Grid Backdrop Pattern */}
        <div
          className="absolute inset-0 pointer-events-none z-0 opacity-40"
          style={{
            backgroundImage: 'linear-gradient(to right, #E2FDE2 1.2px, transparent 1.2px), linear-gradient(to bottom, #E2FDE2 1.2px, transparent 1.2px)',
            backgroundSize: '4rem 4rem'
          }}
        />

        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10">

          {/* Main Footer - 1 Row, 5 Columns */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8 sm:gap-10 mb-12">

            {/* Column 1 - Brand */}
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <PlatformLogo
                  className="w-7 h-7 object-contain max-h-7"
                  fallbackClassName="w-7 h-7 rounded-lg flex items-center justify-center font-black text-xs shadow-2xs shrink-0 select-none"
                  showText
                  textClassName="text-base font-black tracking-tight text-black"
                />
              </div>

              <p className="text-xs sm:text-sm text-zinc-400 font-semibold leading-relaxed max-w-[280px]">
                Bring every conversation into one place. Unified inbox, visual automations, AI chatbots, and CRM sync.
              </p>
            </div>

            {/* Column 2 - Product Links */}
            <div className="space-y-4">
              <h4 className="text-[10px] font-black uppercase text-black tracking-wider">
                Product
              </h4>

              <ul className="space-y-2 text-xs font-bold text-zinc-500">
                <li>
                  <a href="#inbound-message" className="hover:text-black transition-colors">
                    Features
                  </a>
                </li>
                <li>
                  <a href="#pricing" className="hover:text-black transition-colors">
                    Pricing
                  </a>
                </li>
                <li>
                  <a href="/login" className="hover:text-black transition-colors">
                    Log In
                  </a>
                </li>
                <li>
                  <a href="/register" className="hover:text-black transition-colors">
                    Start Free Trial
                  </a>
                </li>
              </ul>
            </div>

            {/* Column 3 - Head Office */}
            <div className="space-y-4">
              <h4 className="text-[10px] font-black uppercase text-black tracking-wider">
                Head Office
              </h4>

              <ul className="space-y-3 text-xs font-bold text-zinc-500">
                <li className="flex items-start gap-2">
                  <span className="shrink-0">📍</span>
                  <span className="leading-relaxed">
                    Sheikh Mujib Road, Agrabad Commercial Area, Chittagong.
                  </span>
                </li>

                <li className="flex items-center gap-2">
                  <span className="shrink-0">📞</span>
                  <a href="tel:+8801608506640" className="hover:text-black transition-colors">
                    +8801608506640
                  </a>
                </li>

                <li className="flex items-center gap-2">
                  <span className="shrink-0">📞</span>
                  <a href="tel:+8809638662657" className="hover:text-black transition-colors">
                    +8809638662657
                  </a>
                </li>
              </ul>
            </div>

            {/* Column 4 - Dinajpur Sub-Office */}
            <div className="space-y-4">
              <h4 className="text-[10px] font-black uppercase text-black tracking-wider">
                Dinajpur Sub-Office
              </h4>

              <ul className="space-y-3 text-xs font-bold text-zinc-500">
                <li className="flex items-start gap-2">
                  <span className="shrink-0">📍</span>
                  <span className="leading-relaxed">
                    Nimnagar Balubari, HB Tower, Sadar, Dinajpur.
                  </span>
                </li>

                <li className="flex items-start gap-2">
                  <span className="shrink-0">✉️</span>
                  <a
                    href={`mailto:${finalSupportEmail2}`}
                    className="hover:text-black transition-colors break-all"
                  >
                    {finalSupportEmail2}
                  </a>
                </li>
              </ul>
            </div>

            {/* Column 5 - Company & Legal */}
            <div className="space-y-4">
              <h4 className="text-[10px] font-black uppercase text-black tracking-wider">
                Company & Legal
              </h4>

              <ul className="space-y-2 text-xs font-bold text-zinc-500">
                <li>
                  <a href="/about" className="hover:text-black transition-colors">
                    About Us
                  </a>
                </li>
                <li>
                  <a href="/terms" className="hover:text-black transition-colors">
                    Terms of Service
                  </a>
                </li>
                <li>
                  <a href="/privacy" className="hover:text-black transition-colors">
                    Privacy Policy
                  </a>
                </li>
                <li>
                  <a href="/security" className="hover:text-black transition-colors">
                    Security & Trust
                  </a>
                </li>
                <li>
                  <a href="/sla" className="hover:text-black transition-colors">
                    SLA & Uptime Guarantee
                  </a>
                </li>
              </ul>
            </div>

          </div>

          {/* Bottom Copyright Segment */}
          <div className="pt-8 border-t border-[#E8E8E6] flex flex-col lg:flex-row justify-between items-center gap-4 text-[10px] font-bold text-zinc-400">

            {/* Copyright */}
            <p>
              © {currentYear} {finalBrandName}. All rights reserved.
            </p>

            {/* Legal Details */}
            <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4">
              <span>
                Trade License: <strong className="text-zinc-600 font-semibold">{tradeLicense}</strong>
              </span>

              <span>•</span>

              <span>
                TIN Certificate: <strong className="text-zinc-600 font-semibold">{tinNumber}</strong>
              </span>

              <span>•</span>

              <span className="hover:text-black transition-colors select-none">
                {finalDomain}
              </span>

              <span>•</span>

              <span className="hover:text-black transition-colors select-none">
                Secure SSL Encrypted
              </span>
            </div>

          </div>

        </div>
      </footer>

      {/* Sticky Floating WhatsApp Button */}
      <a
        href="https://wa.me/8801608506640"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with us on WhatsApp"
        className="fixed bottom-6 right-6 z-[9999] flex items-center justify-center w-14 h-14 rounded-full bg-[#25D366] text-white shadow-xl hover:bg-[#20BA5A] hover:scale-110 transition-all duration-300 group"
      >
        {/* WhatsApp Icon - Inline SVG */}
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="currentColor"
          className="w-8 h-8"
          aria-hidden="true"
        >
          <path d="M20.52 3.48A11.87 11.87 0 0 0 12.06 0C5.5 0 .15 5.34.15 11.9c0 2.1.55 4.16 1.6 5.97L0 24l6.3-1.65a11.9 11.9 0 0 0 5.76 1.47h.01c6.56 0 11.9-5.34 11.9-11.9 0-3.18-1.24-6.17-3.45-8.44ZM12.07 21.8h-.01a9.88 9.88 0 0 1-5.03-1.37l-.36-.21-3.74.98 1-3.65-.23-.38a9.86 9.86 0 0 1-1.52-5.27c0-5.46 4.45-9.91 9.92-9.91 2.65 0 5.14 1.03 7.01 2.91a9.85 9.85 0 0 1 2.9 7.02c0 5.46-4.45 9.9-9.94 9.9Zm5.44-7.42c-.3-.15-1.77-.87-2.05-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.95 1.17-.17.2-.35.22-.65.07-.3-.15-1.27-.47-2.42-1.5-.9-.8-1.5-1.78-1.68-2.08-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.5h-.57c-.2 0-.52.07-.8.37-.27.3-1.05 1.02-1.05 2.5 0 1.47 1.07 2.9 1.22 3.1.15.2 2.1 3.2 5.08 4.49.71.3 1.27.49 1.7.63.71.23 1.36.2 1.87.12.57-.08 1.77-.72 2.02-1.42.25-.7.25-1.3.17-1.42-.07-.13-.27-.2-.57-.35Z" />
        </svg>

        {/* Hover Tooltip */}
        <span className="absolute right-16 whitespace-nowrap rounded-lg bg-white px-3 py-2 text-xs font-bold text-zinc-800 shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300">
          Chat with us
        </span>
      </a>
    </>
  );
}
