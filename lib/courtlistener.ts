const BASE_URL = 'https://www.courtlistener.com/api/rest/v4';
const API_KEY = process.env.COURTLISTENER_API_KEY;

export async function searchCase(caseName: string) {
  const url = `${BASE_URL}/search/?q=${encodeURIComponent(caseName)}&type=o`;
  const res = await fetch(url, {
    headers: API_KEY ? { Authorization: `Token ${API_KEY}` } : {},
  });
  if (!res.ok) return null;
  const data = await res.json();
  return data.results?.[0] || null;
}

export async function verifyCitation(citationText: string) {
  const match = citationText.match(/^(.+?)\s*\(\d{4}\)/);
  if (!match) return { status: 'not_found' as const, confidence: 0 };
  const caseName = match[1].trim();
  const result = await searchCase(caseName);
  if (!result) return { status: 'not_found' as const, confidence: 0, courtlistener_url: null };
  return {
    status: 'verified' as const,
    confidence: 0.9,
    courtlistener_url: `https://www.courtlistener.com${result.absolute_url || ''}`,
  };
}
