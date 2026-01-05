import { Injectable } from '@angular/core';
import * as CryptoJS from 'crypto-js';

@Injectable({
  providedIn: 'root',
})
export class EncryptionService {

  constructor() { }

  encrypt(value: string, secretKey: string): string {
    if (!value || !secretKey) return '';
    return CryptoJS.AES.encrypt(value, secretKey).toString();
  }

  decrypt(textToDecrypt: string, secretKey: string): string {
    if (!textToDecrypt || !secretKey) return '';
    try {
      const bytes = CryptoJS.AES.decrypt(textToDecrypt, secretKey);
      return bytes.toString(CryptoJS.enc.Utf8);
    } catch (e) {
      console.error('Decryption failed', e);
      return '';
    }
  }
}
