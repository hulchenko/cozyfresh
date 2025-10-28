'use client';

import Script from 'next/script';
import { useEffect } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import { trackPageView, captureUtmParams } from '@/lib/analytics';

/**
 * Analytics Tracking Scripts Component
 * 
 * Loads Facebook Pixel and Google Ads conversion tracking.
 * 
 * SETUP REQUIRED:
 * 1. Get Facebook Pixel ID: https://business.facebook.com/events_manager
 * 2. Get Google Ads ID: https://ads.google.com
 * 3. Add to .env.local:
 *    NEXT_PUBLIC_FB_PIXEL_ID=your_pixel_id
 *    NEXT_PUBLIC_GOOGLE_ADS_ID=AW-XXXXXXXXXX
 */
export function TrackingScripts() {
  const fbPixelId = process.env.NEXT_PUBLIC_FB_PIXEL_ID;
  const googleAdsId = process.env.NEXT_PUBLIC_GOOGLE_ADS_ID;
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // Capture UTM parameters on initial load and when they change
  useEffect(() => {
    captureUtmParams();
  }, [searchParams]);

  // Track page views on route change
  useEffect(() => {
    trackPageView(pathname);
  }, [pathname]);

  return (
    <>
      {/* Facebook Pixel */}
      {fbPixelId && (
        <>
          <Script
            id="facebook-pixel"
            strategy="afterInteractive"
            dangerouslySetInnerHTML={{
              __html: `
                !function(f,b,e,v,n,t,s)
                {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
                n.callMethod.apply(n,arguments):n.queue.push(arguments)};
                if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
                n.queue=[];t=b.createElement(e);t.async=!0;
                t.src=v;s=b.getElementsByTagName(e)[0];
                s.parentNode.insertBefore(t,s)}(window, document,'script',
                'https://connect.facebook.net/en_US/fbevents.js');
                fbq('init', '${fbPixelId}');
                fbq('track', 'PageView');
              `,
            }}
          />
          <noscript>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {/* Facebook Pixel noscript fallback requires <img> not Next.js <image /> */}
            <img
              height="1"
              width="1"
              style={{ display: 'none' }}
              src={`https://www.facebook.com/tr?id=${fbPixelId}&ev=PageView&noscript=1`}
              alt=""
            />
          </noscript>
        </>
      )}

      {/* Google Ads */}
      {googleAdsId && (
        <>
          <Script
            id="google-ads"
            strategy="afterInteractive"
            src={`https://www.googletagmanager.com/gtag/js?id=${googleAdsId}`}
          />
          <Script
            id="google-ads-init"
            strategy="afterInteractive"
            dangerouslySetInnerHTML={{
              __html: `
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('js', new Date());
                gtag('config', '${googleAdsId}');
              `,
            }}
          />
        </>
      )}

      {/* Development Mode Warning */}
      {process.env.NODE_ENV === 'development' && (
        <Script
          id="analytics-dev-warning"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              console.log('%c[Analytics] Development Mode', 'color: orange; font-weight: bold');
              console.log('Facebook Pixel ID:', '${fbPixelId || 'NOT SET'}');
              console.log('Google Ads ID:', '${googleAdsId || 'NOT SET'}');
              console.log('To set up analytics, see: .cursor/rules/analytics-setup-guide.md');
            `,
          }}
        />
      )}
    </>
  );
}

