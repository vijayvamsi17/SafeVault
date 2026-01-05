import { Injectable } from '@angular/core';
import { StorageService } from './storage';
import { EncryptionService } from './encryption';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private secretKey: string | null = null;
  private readonly CHECK_PHRASE = 'VALID_VAULT';
  private readonly CHECK_KEY = 'vault_check';

  constructor(
    private storage: StorageService,
    private encryption: EncryptionService
  ) { }

  async isInitialized(): Promise<boolean> {
    const check = await this.storage.get(this.CHECK_KEY);
    return !!check;
  }

  async register(password: string): Promise<void> {
    const encryptedCheck = this.encryption.encrypt(this.CHECK_PHRASE, password);
    await this.storage.set(this.CHECK_KEY, encryptedCheck);
    this.secretKey = password;
  }

  async login(password: string): Promise<boolean> {
    const encryptedCheck = await this.storage.get(this.CHECK_KEY);
    if (!encryptedCheck) return false;

    const decrypted = this.encryption.decrypt(encryptedCheck, password);
    if (decrypted === this.CHECK_PHRASE) {
      this.secretKey = password;
      return true;
    }
    return false;
  }

  logout() {
    this.secretKey = null;
  }

  getKey(): string | null {
    return this.secretKey;
  }

  isLoggedIn(): boolean {
    return !!this.secretKey;
  }
}

