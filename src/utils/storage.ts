import { LostFoundItem, ClaimRequest } from '../types';
import { SAMPLE_ITEMS } from '../data/sampleData';

const STORAGE_KEY = 'findie_items_v3';
const CLAIMS_STORAGE_KEY = 'findie_claims_v3';

export const getStoredItems = (): LostFoundItem[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem('foundr_items_v2');
    if (!raw) {
      // Seed initial data
      localStorage.setItem(STORAGE_KEY, JSON.stringify(SAMPLE_ITEMS));
      return SAMPLE_ITEMS;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
      return parsed;
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(SAMPLE_ITEMS));
    return SAMPLE_ITEMS;
  } catch (err) {
    console.warn('Failed reading from localStorage, using in-memory sample items', err);
    return SAMPLE_ITEMS;
  }
};

export const saveItems = (items: LostFoundItem[]): void => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch (err) {
    console.error('Failed to save to localStorage', err);
  }
};

export const addNewItem = (item: Omit<LostFoundItem, 'id' | 'createdAt' | 'status'> & { id?: string; status?: LostFoundItem['status'] }): LostFoundItem => {
  const currentItems = getStoredItems();
  const newItem: LostFoundItem = {
    ...item,
    id: item.id || `item-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
    status: item.status || 'active',
    createdAt: Date.now()
  };

  const updated = [newItem, ...currentItems];
  saveItems(updated);
  return newItem;
};

export const updateItemStatus = (itemId: string, status: LostFoundItem['status']): LostFoundItem[] => {
  const items = getStoredItems();
  const updated = items.map((it) => (it.id === itemId ? { ...it, status } : it));
  saveItems(updated);
  return updated;
};

export const deleteItem = (itemId: string): LostFoundItem[] => {
  const items = getStoredItems();
  const updated = items.filter((it) => it.id !== itemId);
  saveItems(updated);
  return updated;
};

export const resetToSampleData = (): LostFoundItem[] => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(SAMPLE_ITEMS));
    localStorage.removeItem(CLAIMS_STORAGE_KEY);
  } catch (e) {
    console.error(e);
  }
  return SAMPLE_ITEMS;
};

export const getStoredClaims = (): ClaimRequest[] => {
  try {
    const raw = localStorage.getItem(CLAIMS_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

export const submitClaim = (claim: Omit<ClaimRequest, 'id' | 'timestamp'>): ClaimRequest => {
  const claims = getStoredClaims();
  const newClaim: ClaimRequest = {
    ...claim,
    id: `claim-${Date.now()}`,
    timestamp: Date.now()
  };
  claims.push(newClaim);
  try {
    localStorage.setItem(CLAIMS_STORAGE_KEY, JSON.stringify(claims));
  } catch (e) {
    console.error(e);
  }
  return newClaim;
};
