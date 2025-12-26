import type { EncryptedVault } from '../types';
import { CRYPTO_CONFIG } from './const';

export async function deriveKey(
  masterPassword: string,
  salt: BufferSource
): Promise<CryptoKey> {
  const encoder = new TextEncoder();
  const passwordBuffer = encoder.encode(masterPassword);

  const importedKey = await crypto.subtle.importKey(
    'raw',
    passwordBuffer,
    { name: 'PBKDF2' },
    false,
    ['deriveKey']
  );

  return crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: salt as BufferSource,
      iterations: CRYPTO_CONFIG.keyDerivationIterations,
      hash: 'SHA-256',
    },
    importedKey,
    { name: CRYPTO_CONFIG.algorithm, length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

export async function encryptDataWithKey(
  data: string,
  key: CryptoKey,
  salt: Uint8Array
): Promise<EncryptedVault> {
  const encoder = new TextEncoder();
  const plaintext = encoder.encode(data);

  const iv = crypto.getRandomValues(new Uint8Array(CRYPTO_CONFIG.ivLength));

  const ciphertext = await crypto.subtle.encrypt(
    { name: CRYPTO_CONFIG.algorithm, iv },
    key,
    plaintext
  );

  return {
    data: arrayBufferToBase64(ciphertext),
    iv: arrayBufferToBase64(iv),
    salt: arrayBufferToBase64(salt),
  };
}

export async function decryptDataWithKey(
  encryptedVault: EncryptedVault,
  key: CryptoKey
): Promise<string> {
  const iv = base64ToArrayBuffer(encryptedVault.iv) as BufferSource;
  const ciphertext = base64ToArrayBuffer(encryptedVault.data) as BufferSource;

  try {
    const plaintext = await crypto.subtle.decrypt(
      { name: CRYPTO_CONFIG.algorithm, iv: iv as BufferSource },
      key,
      ciphertext
    );

    const decoder = new TextDecoder();
    return decoder.decode(plaintext);
  } catch (error) {
    console.error('Decryption failed:', error);
    throw new Error('Decryption failed. Invalid password or corrupted data.');
  }
}

export async function hashMasterPassword(masterPassword: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(masterPassword);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  return arrayBufferToBase64(hashBuffer);
}

export async function verifyMasterPassword(
  masterPassword: string,
  storedHash: string
): Promise<boolean> {
  const hash = await hashMasterPassword(masterPassword);
  return hash === storedHash;
}

function arrayBufferToBase64(buffer: ArrayBuffer | Uint8Array): string {
  const bytes = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

export function base64ToArrayBuffer(base64: string): Uint8Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export function generatePassword(
  length: number = 16,
  options: {
    uppercase?: boolean;
    lowercase?: boolean;
    numbers?: boolean;
    symbols?: boolean;
  } = {}
): string {
  const {
    uppercase = true,
    lowercase = true,
    numbers = true,
    symbols = true,
  } = options;

  let charset = '';
  if (uppercase) charset += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  if (lowercase) charset += 'abcdefghijklmnopqrstuvwxyz';
  if (numbers) charset += '0123456789';
  if (symbols) charset += '!@#$%^&*()_+-=[]{}|;:,.<>?';

  if (charset.length === 0) {
    throw new Error('At least one character set must be selected');
  }

  const randomValues = crypto.getRandomValues(new Uint8Array(length));
  let password = '';

  for (let i = 0; i < length; i++) {
    password += charset[randomValues[i] % charset.length];
  }

  return password;
}
