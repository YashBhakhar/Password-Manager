import type { CryptoConfig } from "../types";

export const STORAGE_KEYS = {
  ENCRYPTED_VAULT: 'secureVault_encryptedData',
  MASTER_PASSWORD_HASH: 'secureVault_masterHash',
} as const;

export const CRYPTO_CONFIG: CryptoConfig = {
  algorithm: 'AES-GCM',
  keyDerivationIterations: 100000,
  ivLength: 12,
  saltLength: 16,
};
