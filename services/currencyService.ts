
// O'zbekiston Markaziy Banki ma'lumotlari asosida
export interface CurrencyRate {
  code: string;
  name: string;
  rate: number;
  diff: number;
  trend: 'up' | 'down' | 'stable';
  date: string;
}

interface CbuResponseItem {
  id: number;
  Code: string;
  Ccy: string;
  CcyNm_RU: string;
  CcyNm_UZ: string;
  CcyNm_UZC: string;
  CcyNm_EN: string;
  Nominal: string;
  Rate: string;
  Diff: string;
  Date: string;
}

export const fetchCurrencies = async (): Promise<CurrencyRate[]> => {
  try {
    // Markaziy Bank API (JSON format)
    // Using a more reliable CORS proxy to bypass browser restrictions
    const proxyUrl = 'https://corsproxy.io/?';
    const targetUrl = 'https://cbu.uz/uz/arkhiv-kursov-valyut/json/';
    
    const response = await fetch(proxyUrl + encodeURIComponent(targetUrl));
    
    if (!response.ok) {
      throw new Error(`Network response was not ok: ${response.status} ${response.statusText}`);
    }

    const data: CbuResponseItem[] = await response.json();
    
    // Bizga kerakli valyutalar: USD, EUR, CNY, RUB
    const targetCurrencies = ['USD', 'EUR', 'CNY', 'RUB'];
    
    const formattedData = data
      .filter(item => targetCurrencies.includes(item.Ccy))
      .map(item => {
        const diff = parseFloat(item.Diff);
        return {
          code: item.Ccy,
          name: item.CcyNm_UZ,
          rate: parseFloat(item.Rate),
          diff: diff,
          trend: diff > 0 ? 'up' : diff < 0 ? 'down' : 'stable',
          date: item.Date
        } as CurrencyRate;
      });

    // Tartiblash (USD birinchi bo'lishi uchun)
    const order = { 'USD': 1, 'EUR': 2, 'CNY': 3, 'RUB': 4 };
    return formattedData.sort((a, b) => (order[a.code as keyof typeof order] || 99) - (order[b.code as keyof typeof order] || 99));

  } catch (error) {
    console.warn("Valyuta olishda xatolik (CBU API), zaxira ma'lumot ishlatilmoqda. (CORS yoki tarmoq xatosi)", error);
    // Fallback data (Agar API ishlamasa yoki CORS muammosi bo'lsa)
    return [
      { code: 'USD', name: 'AQSH dollari', rate: 12840.00, diff: 12.05, trend: 'up', date: new Date().toLocaleDateString() },
      { code: 'EUR', name: 'YEVRO', rate: 13950.50, diff: -25.10, trend: 'down', date: new Date().toLocaleDateString() },
      { code: 'CNY', name: 'Xitoy yuani', rate: 1775.30, diff: 5.20, trend: 'up', date: new Date().toLocaleDateString() },
      { code: 'RUB', name: 'Rossiya rubli', rate: 135.50, diff: 0.50, trend: 'up', date: new Date().toLocaleDateString() }
    ];
  }
};
