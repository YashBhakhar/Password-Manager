export interface Secret {
  id: string;
  name: string;
  username: string;
  password: string;
  notes?: string;
}

export interface EncryptedVault {
  data: string;
  iv: string;
  salt: string;
}

export interface CryptoConfig {
  algorithm: string;
  keyDerivationIterations: number;
  ivLength: number;
  saltLength: number;
}
