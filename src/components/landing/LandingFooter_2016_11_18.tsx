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


          {/* Column 3 - Head Office */}
          <div className="space-y-4">
            <h4 className="text-[10px] font-black uppercase text-black tracking-wider">Head Office</h4>
            <ul className="space-y-3 text-xs font-bold text-zinc-500">
              <li className="flex items-start gap-2">
                <span className="shrink-0">📍</span>
                <span className="leading-relaxed">
                  Sheikh Mujib Road, Agrabad Commercial Area, Chittagong.
                </span>
              </li>
              <li className="flex items-center gap-2">
                <span className="shrink-0">📞</span>
                <a href="tel:01608506640" className="hover:text-black transition-colors">
                  +88001608506640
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
            <h4 className="text-[10px] font-black uppercase text-black tracking-wider">Dinajpur Sub-Office</h4>
            <ul className="space-y-3 text-xs font-bold text-zinc-500">
              <li className="flex items-start gap-2">
                <span className="shrink-0">📍</span>
                <span className="leading-relaxed">
                  Nimnagar Balubari, HB Tower, Sadar, Dinajpur.
                </span>
              </li>
              {/* <li className="flex items-start gap-2">
                <span className="shrink-0">✉️</span>
                <a href={`mailto:${finalSupportEmail}`} className="hover:text-black transition-colors break-all">
                  {finalSupportEmail}
                </a>
              </li> */}
              <li className="flex items-start gap-2">
                <span className="shrink-0">✉️</span>
                <a href={`mailto:${finalSupportEmail2}`} className="hover:text-black transition-colors break-all">
                  {finalSupportEmail2}
                </a>
              </li>
            </ul>
          </div>

           {/* Column 2 - Product Links */}
          <div className="space-y-4">
            <h4 className="text-[10px] font-black uppercase text-black tracking-wider">Product</h4>
            <ul className="space-y-2 text-xs font-bold text-zinc-500">
              <li>
                <a href="#inbound-message" className="hover:text-black transition-colors">Features</a>
              </li>
              <li>
                <a href="#pricing" className="hover:text-black transition-colors">Pricing</a>
              </li>
              <li>
                <a href="/login" className="hover:text-black transition-colors">Log In</a>
              </li>
              <li>
                <a href="/register" className="hover:text-black transition-colors">Start Free Trial</a>
              </li>
            </ul>
          </div>

          {/* Column 5 - Legal & Company Links */}
          <div className="space-y-4">
            <h4 className="text-[10px] font-black uppercase text-black tracking-wider">Company & Legal</h4>
            <ul className="space-y-2 text-xs font-bold text-zinc-500">
              <li>
                <a href="/about" className="hover:text-black transition-colors">About Us</a>
              </li>
              <li>
                <a href="/terms" className="hover:text-black transition-colors">Terms of Service</a>
              </li>
              <li>
                <a href="/privacy" className="hover:text-black transition-colors">Privacy Policy</a>
              </li>
              <li>
                <a href="/security" className="hover:text-black transition-colors">Security & Trust</a>
              </li>
              <li>
                <a href="/sla" className="hover:text-black transition-colors">SLA & Uptime Guarantee</a>
              </li>
            </ul>
          </div>

        </div>

        {/* Bottom copyright segment */}
        <div className="pt-8 border-t border-[#E8E8E6] flex flex-col sm:flex-row justify-between items-center gap-4 text-[10px] font-bold text-zinc-400">
          <p>© {currentYear} {finalBrandName}. All rights reserved.</p>
          <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4">
            <span>Trade License: <strong className="text-zinc-600 font-semibold">{tradeLicense}</strong></span>
            <span>•</span>
            <span>TIN Certificate: <strong className="text-zinc-600 font-semibold">{tinNumber}</strong></span>
            <span>•</span>
            <span className="hover:text-black transition-colors select-none">{finalDomain}</span>
            <span>•</span>
            <span className="hover:text-black transition-colors select-none">Secure SSL Encrypted</span>
          </div>
        </div>

      </div>
    </footer>
  );
}