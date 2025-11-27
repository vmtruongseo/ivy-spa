export const API_BASE_url = process.env.NEXT_PUBLIC_SERVER_URL || '';

export const fetcher = async (url: string, options?: RequestInit) => {
  const res = await fetch(`${API_BASE_url}${url}`, options);
  if (!res.ok) {
    throw new Error(`API Error: ${res.status} ${res.statusText}`);
  }
  return res.json();
};
