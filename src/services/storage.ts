import type { SavedAccount, Language } from '@/types/2fa';

const STORAGE_KEY = '2fa_accounts';
const LANGUAGE_KEY = '2fa_language';

export function saveAccount(account: Omit<SavedAccount, 'id' | 'createdAt'>): SavedAccount {
  const accounts = getAccounts();
  const newAccount: SavedAccount = {
    ...account,
    id: crypto.randomUUID(),
    createdAt: Date.now(),
  };
  accounts.push(newAccount);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(accounts));
  return newAccount;
}

export function getAccounts(): SavedAccount[] {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export function deleteAccount(id: string): void {
  const accounts = getAccounts().filter(acc => acc.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(accounts));
}

export function clearAccounts(): void {
  localStorage.removeItem(STORAGE_KEY);
}

export function saveLanguage(lang: Language): void {
  localStorage.setItem(LANGUAGE_KEY, lang);
}

export function getLanguage(): Language {
  const lang = localStorage.getItem(LANGUAGE_KEY);
  return (lang === 'en' || lang === 'zh') ? lang : 'zh';
}
