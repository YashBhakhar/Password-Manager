import type { Secret } from '../types';
import { encryptDataWithKey, decryptDataWithKey, deriveKey, hashMasterPassword, verifyMasterPassword, base64ToArrayBuffer } from './crypto';
import {
  saveEncryptedVault,
  loadEncryptedVault,
  saveMasterPasswordHash,
  loadMasterPasswordHash,
  isVaultInitialized,
} from './storage';
import { CRYPTO_CONFIG } from './const';

export class VaultManager {
  private secrets: Secret[] = [];
  private isUnlocked: boolean = false;
  private derivedKey: CryptoKey | null = null;
  private salt: Uint8Array | null = null;

  async initializeVault(masterPassword: string): Promise<void> {
    if (isVaultInitialized()) {
      throw new Error('Vault already initialized');
    }

    const hash = await hashMasterPassword(masterPassword);
    saveMasterPasswordHash(hash);

    this.salt = crypto.getRandomValues(new Uint8Array(CRYPTO_CONFIG.saltLength));
    this.derivedKey = await deriveKey(masterPassword, this.salt as BufferSource);

    this.secrets = [];
    this.isUnlocked = true;

    await this.saveVault();
  }

  async unlockVault(masterPassword: string): Promise<Secret[]> {
    const storedHash = loadMasterPasswordHash();

    if (!storedHash) {
      throw new Error('Vault not initialized');
    }

    const isValid = await verifyMasterPassword(masterPassword, storedHash);

    if (!isValid) {
      throw new Error('Invalid master password');
    }

    const encryptedVault = loadEncryptedVault();

    if (encryptedVault) {
      try {
        const saltBuffer = base64ToArrayBuffer(encryptedVault.salt);
        this.salt = saltBuffer;
        this.derivedKey = await deriveKey(masterPassword, saltBuffer as BufferSource);

        const decryptedData = await decryptDataWithKey(encryptedVault, this.derivedKey);
        this.secrets = JSON.parse(decryptedData);
      } catch (error) {
        console.error('Failed to decrypt vault:', error);
        throw new Error('Failed to decrypt vault. Data may be corrupted.');
      }
    } else {
      this.salt = crypto.getRandomValues(new Uint8Array(CRYPTO_CONFIG.saltLength));
      this.derivedKey = await deriveKey(masterPassword, this.salt as BufferSource);
      this.secrets = [];
    }

    this.isUnlocked = true;

    return this.getSecrets();
  }

  lockVault(): void {
    this.secrets = [];
    this.derivedKey = null;
    this.salt = null;
    this.isUnlocked = false;
  }

  async addSecret(
    secret: Omit<Secret, 'id'>
  ): Promise<Secret> {
    this.ensureUnlocked();

    const newSecret: Secret = {
      ...secret,
      id: crypto.randomUUID(),
    };

    this.secrets.push(newSecret);
    await this.saveVault();

    return newSecret;
  }

  async updateSecret(
    id: string,
    updates: Partial<Omit<Secret, 'id'>>
  ): Promise<Secret> {
    this.ensureUnlocked();

    const index = this.secrets.findIndex((s) => s.id === id);

    if (index === -1) {
      throw new Error('Secret not found');
    }

    this.secrets[index] = {
      ...this.secrets[index],
      ...updates,
    };

    await this.saveVault();

    return this.secrets[index];
  }

  async deleteSecret(id: string): Promise<void> {
    this.ensureUnlocked();

    const secret = this.getSecret(id);

    if (!secret) {
      throw new Error('Secret not found');
    }

    this.secrets.splice(this.secrets.indexOf(secret), 1);
    await this.saveVault();
  }

  getSecrets(): Secret[] {
    this.ensureUnlocked();
    return [...this.secrets];
  }

  getSecret(id: string): Secret | undefined {
    this.ensureUnlocked();
    return this.secrets.find((s) => s.id === id);
  }

  searchSecrets(query: string): Secret[] {
    this.ensureUnlocked();

    const lowerQuery = query.toLowerCase();

    return this.secrets.filter(
      (secret) =>
        secret.name.toLowerCase().includes(lowerQuery) ||
        secret.username.toLowerCase().includes(lowerQuery)
    );
  }
  
  private async saveVault(): Promise<void> {
    if (!this.derivedKey || !this.salt) {
      throw new Error('Vault key not available');
    }

    const data = JSON.stringify(this.secrets);
    const encryptedVault = await encryptDataWithKey(data, this.derivedKey, this.salt);
    saveEncryptedVault(encryptedVault);
  }

  private ensureUnlocked(): void {
    if (!this.isUnlocked) {
      throw new Error('Vault is locked');
    }
  }
}

export const vaultManager = new VaultManager();
