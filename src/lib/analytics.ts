/**
 * Analytics Tracking Library
 * 
 * Handles Facebook Pixel and Google Ads conversion tracking.
 * Follow setup instructions in .cursor/rules/analytics-setup-guide.md
 */

// Type definitions
export interface ConversionEvent {
  event: 'booking_submitted' | 'contact_form_submitted' | 'phone_clicked';
  value?: number; // Revenue in CAD
  currency?: string;
  service?: string;
}

/**
 * Track Facebook Pixel event
 * Docs: https://developers.facebook.com/docs/meta-pixel
 */
export function trackFacebookEvent(
  eventName: 'PageView' | 'Lead' | 'Contact' | 'ViewContent',
  params?: Record<string, string | number | boolean | null | undefined>
) {
  if (typeof window === 'undefined') return;
  
  try {
    // Check if Facebook Pixel is loaded
    if (typeof window.fbq === 'function') {
      window.fbq('track', eventName, params);
      // Only log in development
      if (process.env.NODE_ENV === 'development') {
        if (params) {
          console.log('[Facebook Pixel]', eventName, params);
        } else {
          console.log('[Facebook Pixel]', eventName);
        }
      }
    } else {
      if (process.env.NODE_ENV === 'development') {
        console.warn('[Facebook Pixel] Not loaded yet');
      }
    }
  } catch (error) {
    console.error('[Facebook Pixel] Error:', error);
  }
}

/**
 * Track Google Ads conversion
 * Docs: https://support.google.com/google-ads/answer/6331304
 */
export function trackGoogleAdsConversion(
  conversionLabel: string,
  value?: number,
  currency: string = 'CAD'
) {
  if (typeof window === 'undefined') return;
  
  try {
    // Check if Google Ads gtag is loaded
    if (typeof window.gtag === 'function') {
      window.gtag('event', 'conversion', {
        send_to: `${process.env.NEXT_PUBLIC_GOOGLE_ADS_ID}/${conversionLabel}`,
        value: value,
        currency: currency,
        transaction_id: `booking_${Date.now()}`, // Prevent duplicate tracking
      });
      if (process.env.NODE_ENV === 'development') {
        console.log('[Google Ads]', conversionLabel, { value, currency });
      }
    } else {
      if (process.env.NODE_ENV === 'development') {
        console.warn('[Google Ads] gtag not loaded yet');
      }
    }
  } catch (error) {
    console.error('[Google Ads] Error:', error);
  }
}

/**
 * Track booking conversion across all platforms
 */
export function trackBookingConversion(params: {
  value: number;
  service: string;
  source?: string;
}) {
  const { value, service, source } = params;
  
  // Facebook Pixel: Lead event
  trackFacebookEvent('Lead', {
    value: value,
    currency: 'CAD',
    content_name: service,
    source: source || 'unknown',
  });
  
  // Google Ads: Booking conversion
  // Note: You'll need to replace 'BOOKING_CONVERSION_LABEL' with actual label from Google Ads
  const googleAdsLabel = process.env.NEXT_PUBLIC_GOOGLE_ADS_BOOKING_LABEL;
  if (googleAdsLabel) {
    trackGoogleAdsConversion(googleAdsLabel, value);
  }
  
  if (process.env.NODE_ENV === 'development') {
    console.log('[Conversion Tracked]', { value, service, source });
  }
}

/**
 * Track contact form submission
 */
export function trackContactFormSubmission() {
  const utmSource = getUtmSource();
  
  // Facebook Pixel: Contact event
  trackFacebookEvent('Contact', {
    source: utmSource,
  });
  
  // Google Ads: Contact conversion (optional)
  const googleAdsLabel = process.env.NEXT_PUBLIC_GOOGLE_ADS_CONTACT_LABEL;
  if (googleAdsLabel) {
    trackGoogleAdsConversion(googleAdsLabel);
  }
  
  if (process.env.NODE_ENV === 'development') {
    console.log('[Contact Form Tracked]', { source: utmSource });
  }
}

/**
 * Track phone click (call-to-action)
 */
export function trackPhoneClick() {
  const utmSource = getUtmSource();
  
  // Facebook Pixel: Contact event
  trackFacebookEvent('Contact', {
    content_name: 'Phone Call',
    source: utmSource,
  });
  
  // Google Ads: Phone call conversion (optional)
  const googleAdsLabel = process.env.NEXT_PUBLIC_GOOGLE_ADS_PHONE_LABEL;
  if (googleAdsLabel) {
    trackGoogleAdsConversion(googleAdsLabel);
  }
  
  if (process.env.NODE_ENV === 'development') {
    console.log('[Phone Click Tracked]', { source: utmSource });
  }
}

/**
 * Track page view
 * Called automatically by analytics scripts, but can be manually triggered
 */
export function trackPageView(pagePath?: string) {
  // Facebook Pixel automatically tracks PageView
  // This is for manual tracking if needed
  trackFacebookEvent('PageView');
  
  if (process.env.NODE_ENV === 'development') {
    console.log('[Page View Tracked]', pagePath);
  }
}

/**
 * Capture and store UTM parameters from URL
 */
export function captureUtmParams() {
  if (typeof window === 'undefined') return;
  
  const searchParams = new URLSearchParams(window.location.search);
  const utmParams = {
    utm_source: searchParams.get('utm_source'),
    utm_medium: searchParams.get('utm_medium'),
    utm_campaign: searchParams.get('utm_campaign'),
    utm_content: searchParams.get('utm_content'),
    utm_term: searchParams.get('utm_term'),
  };

  // Only save if at least one UTM parameter exists
  if (Object.values(utmParams).some(value => value !== null)) {
    sessionStorage.setItem('utm_params', JSON.stringify(utmParams));
    if (process.env.NODE_ENV === 'development') {
      console.log('[UTM Captured]', utmParams);
    }
    return utmParams;
  }
  
  return null;
}

/**
 * Get stored UTM parameters
 */
export function getUtmParams() {
  if (typeof window === 'undefined') return {};
  
  const utmParamsStr = sessionStorage.getItem('utm_params');
  return utmParamsStr ? JSON.parse(utmParamsStr) : {};
}

/**
 * Get UTM source for attribution
 */
export function getUtmSource(): string {
  const utmParams = getUtmParams();
  return utmParams.utm_source || 'direct';
}

// Type augmentation for window object
declare global {
  interface Window {
    fbq?: (
      command: 'track' | 'trackCustom',
      eventName: string,
      params?: Record<string, string | number | boolean | null | undefined>
    ) => void;
    gtag?: (
      command: 'event' | 'config',
      eventName: string,
      params?: Record<string, string | number | boolean | null | undefined>
    ) => void;
  }
}

