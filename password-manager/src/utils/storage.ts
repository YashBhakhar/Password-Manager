import type { EncryptedVault } from '../types';
import { STORAGE_KEYS } from './const';

export function saveEncryptedVault(encryptedVault: EncryptedVault): void {
  localStorage.setItem(
    STORAGE_KEYS.ENCRYPTED_VAULT,
    JSON.stringify(encryptedVault)
  );
}

export function loadEncryptedVault(): EncryptedVault | null {
  const data = localStorage.getItem(STORAGE_KEYS.ENCRYPTED_VAULT);
  return data ? JSON.parse(data) : null;
}

export function saveMasterPasswordHash(hash: string): void {
  localStorage.setItem(STORAGE_KEYS.MASTER_PASSWORD_HASH, hash);
}

export function loadMasterPasswordHash(): string | null {
  return localStorage.getItem(STORAGE_KEYS.MASTER_PASSWORD_HASH);
}

export function isVaultInitialized(): boolean {
  return loadMasterPasswordHash() !== null;
}
