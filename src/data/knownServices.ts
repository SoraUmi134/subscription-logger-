import { KnownService } from '../types';

/**
 * 既知のサブスクリプションサービスのデータベース
 * URLから自動検出するために使用
 */
export const knownServices: KnownService[] = [
  // 動画配信サービス
  {
    name: 'Netflix',
    domains: ['netflix.com', 'netflix.co.jp'],
    category: 'streaming',
    defaultBillingCycle: 'monthly',
    commonPrices: [
      { currency: 'JPY', price: 790, billingCycle: 'monthly' },
      { currency: 'JPY', price: 1490, billingCycle: 'monthly' },
      { currency: 'JPY', price: 1980, billingCycle: 'monthly' },
    ],
  },
  {
    name: 'Amazon Prime',
    domains: ['amazon.co.jp', 'amazon.com', 'primevideo.com'],
    category: 'streaming',
    defaultBillingCycle: 'monthly',
    commonPrices: [
      { currency: 'JPY', price: 600, billingCycle: 'monthly' },
      { currency: 'JPY', price: 5900, billingCycle: 'yearly' },
    ],
  },
  {
    name: 'Disney+',
    domains: ['disneyplus.com', 'disneyplus.disney.co.jp'],
    category: 'streaming',
    defaultBillingCycle: 'monthly',
    commonPrices: [
      { currency: 'JPY', price: 990, billingCycle: 'monthly' },
      { currency: 'JPY', price: 9900, billingCycle: 'yearly' },
    ],
  },
  {
    name: 'Hulu',
    domains: ['hulu.com', 'hulu.jp'],
    category: 'streaming',
    defaultBillingCycle: 'monthly',
    commonPrices: [
      { currency: 'JPY', price: 1026, billingCycle: 'monthly' },
    ],
  },
  {
    name: 'U-NEXT',
    domains: ['unext.jp', 'video.unext.jp'],
    category: 'streaming',
    defaultBillingCycle: 'monthly',
    commonPrices: [
      { currency: 'JPY', price: 2189, billingCycle: 'monthly' },
    ],
  },
  {
    name: 'dアニメストア',
    domains: ['anime.dmkt-sp.jp', 'danimestore.docomo.ne.jp'],
    category: 'streaming',
    defaultBillingCycle: 'monthly',
    commonPrices: [
      { currency: 'JPY', price: 550, billingCycle: 'monthly' },
    ],
  },
  {
    name: 'YouTube Premium',
    domains: ['youtube.com', 'youtube.co.jp'],
    category: 'streaming',
    defaultBillingCycle: 'monthly',
    commonPrices: [
      { currency: 'JPY', price: 1280, billingCycle: 'monthly' },
    ],
  },
  {
    name: 'Abema Premium',
    domains: ['abema.tv'],
    category: 'streaming',
    defaultBillingCycle: 'monthly',
    commonPrices: [
      { currency: 'JPY', price: 960, billingCycle: 'monthly' },
    ],
  },

  // 音楽配信サービス
  {
    name: 'Spotify',
    domains: ['spotify.com'],
    category: 'streaming',
    defaultBillingCycle: 'monthly',
    commonPrices: [
      { currency: 'JPY', price: 980, billingCycle: 'monthly' },
    ],
  },
  {
    name: 'Apple Music',
    domains: ['music.apple.com', 'apple.com'],
    category: 'streaming',
    defaultBillingCycle: 'monthly',
    commonPrices: [
      { currency: 'JPY', price: 1080, billingCycle: 'monthly' },
    ],
  },
  {
    name: 'Amazon Music Unlimited',
    domains: ['music.amazon.co.jp', 'music.amazon.com'],
    category: 'streaming',
    defaultBillingCycle: 'monthly',
    commonPrices: [
      { currency: 'JPY', price: 1080, billingCycle: 'monthly' },
    ],
  },
  {
    name: 'LINE MUSIC',
    domains: ['music.line.me'],
    category: 'streaming',
    defaultBillingCycle: 'monthly',
    commonPrices: [
      { currency: 'JPY', price: 980, billingCycle: 'monthly' },
    ],
  },

  // ソフトウェア・SaaS
  {
    name: 'Adobe Creative Cloud',
    domains: ['adobe.com', 'account.adobe.com'],
    category: 'software',
    defaultBillingCycle: 'monthly',
    commonPrices: [
      { currency: 'JPY', price: 6480, billingCycle: 'monthly' },
    ],
  },
  {
    name: 'Microsoft 365',
    domains: ['microsoft.com', 'office.com', 'office365.com'],
    category: 'software',
    defaultBillingCycle: 'monthly',
    commonPrices: [
      { currency: 'JPY', price: 1284, billingCycle: 'monthly' },
    ],
  },
  {
    name: 'GitHub',
    domains: ['github.com'],
    category: 'software',
    defaultBillingCycle: 'monthly',
    commonPrices: [
      { currency: 'USD', price: 4, billingCycle: 'monthly' },
    ],
  },
  {
    name: 'Notion',
    domains: ['notion.so'],
    category: 'software',
    defaultBillingCycle: 'monthly',
    commonPrices: [
      { currency: 'USD', price: 8, billingCycle: 'monthly' },
    ],
  },
  {
    name: 'Evernote',
    domains: ['evernote.com'],
    category: 'software',
    defaultBillingCycle: 'yearly',
    commonPrices: [
      { currency: 'JPY', price: 5200, billingCycle: 'yearly' },
    ],
  },
  {
    name: 'Dropbox',
    domains: ['dropbox.com'],
    category: 'storage',
    defaultBillingCycle: 'monthly',
    commonPrices: [
      { currency: 'USD', price: 11.99, billingCycle: 'monthly' },
    ],
  },
  {
    name: 'Google One',
    domains: ['one.google.com'],
    category: 'storage',
    defaultBillingCycle: 'monthly',
    commonPrices: [
      { currency: 'JPY', price: 250, billingCycle: 'monthly' },
      { currency: 'JPY', price: 380, billingCycle: 'monthly' },
    ],
  },
  {
    name: 'iCloud+',
    domains: ['icloud.com', 'apple.com'],
    category: 'storage',
    defaultBillingCycle: 'monthly',
    commonPrices: [
      { currency: 'JPY', price: 130, billingCycle: 'monthly' },
      { currency: 'JPY', price: 400, billingCycle: 'monthly' },
    ],
  },

  // ニュース・メディア
  {
    name: '日経電子版',
    domains: ['nikkei.com'],
    category: 'news',
    defaultBillingCycle: 'monthly',
    commonPrices: [
      { currency: 'JPY', price: 4277, billingCycle: 'monthly' },
    ],
  },
  {
    name: 'NewsPicks',
    domains: ['newspicks.com'],
    category: 'news',
    defaultBillingCycle: 'monthly',
    commonPrices: [
      { currency: 'JPY', price: 1850, billingCycle: 'monthly' },
    ],
  },
  {
    name: 'The New York Times',
    domains: ['nytimes.com'],
    category: 'news',
    defaultBillingCycle: 'monthly',
    commonPrices: [
      { currency: 'USD', price: 17, billingCycle: 'monthly' },
    ],
  },

  // ゲーム
  {
    name: 'PlayStation Plus',
    domains: ['playstation.com', 'store.playstation.com'],
    category: 'gaming',
    defaultBillingCycle: 'monthly',
    commonPrices: [
      { currency: 'JPY', price: 850, billingCycle: 'monthly' },
      { currency: 'JPY', price: 5143, billingCycle: 'yearly' },
    ],
  },
  {
    name: 'Nintendo Switch Online',
    domains: ['nintendo.co.jp', 'nintendo.com'],
    category: 'gaming',
    defaultBillingCycle: 'yearly',
    commonPrices: [
      { currency: 'JPY', price: 2400, billingCycle: 'yearly' },
    ],
  },
  {
    name: 'Xbox Game Pass',
    domains: ['xbox.com'],
    category: 'gaming',
    defaultBillingCycle: 'monthly',
    commonPrices: [
      { currency: 'JPY', price: 1100, billingCycle: 'monthly' },
    ],
  },

  // 教育
  {
    name: 'Udemy',
    domains: ['udemy.com'],
    category: 'education',
    defaultBillingCycle: 'one-time',
  },
  {
    name: 'Coursera',
    domains: ['coursera.org'],
    category: 'education',
    defaultBillingCycle: 'monthly',
  },
  {
    name: 'スタディサプリ',
    domains: ['studysapuri.jp'],
    category: 'education',
    defaultBillingCycle: 'monthly',
    commonPrices: [
      { currency: 'JPY', price: 2178, billingCycle: 'monthly' },
    ],
  },

  // フィットネス
  {
    name: 'LEAN BODY',
    domains: ['lp.lean-body.jp'],
    category: 'fitness',
    defaultBillingCycle: 'monthly',
    commonPrices: [
      { currency: 'JPY', price: 1980, billingCycle: 'monthly' },
    ],
  },

  // クレジットカード年会費（主要カード）
  {
    name: '楽天カード',
    domains: ['rakuten-card.co.jp'],
    category: 'credit-card',
    defaultBillingCycle: 'yearly',
    commonPrices: [
      { currency: 'JPY', price: 0, billingCycle: 'yearly' },
    ],
  },
  {
    name: '楽天プレミアムカード',
    domains: ['rakuten-card.co.jp'],
    category: 'credit-card',
    defaultBillingCycle: 'yearly',
    commonPrices: [
      { currency: 'JPY', price: 11000, billingCycle: 'yearly' },
    ],
  },
];

/**
 * URLから既知のサービスを検出する
 */
export function detectServiceFromUrl(url: string): KnownService | null {
  if (!url) return null;

  try {
    const urlObj = new URL(url.startsWith('http') ? url : `https://${url}`);
    const hostname = urlObj.hostname.toLowerCase();

    for (const service of knownServices) {
      for (const domain of service.domains) {
        if (hostname.includes(domain.toLowerCase())) {
          return service;
        }
      }
    }
  } catch (error) {
    // Invalid URL
  }

  return null;
}

/**
 * 商店名から既知のサービスを検出する（クレカ明細用）
 */
export function detectServiceFromMerchant(merchant: string): KnownService | null {
  const merchantLower = merchant.toLowerCase();

  for (const service of knownServices) {
    const serviceLower = service.name.toLowerCase();
    if (merchantLower.includes(serviceLower) || serviceLower.includes(merchantLower)) {
      return service;
    }

    // ドメイン名からも検索
    for (const domain of service.domains) {
      const domainName = domain.split('.')[0];
      if (merchantLower.includes(domainName)) {
        return service;
      }
    }
  }

  return null;
}
