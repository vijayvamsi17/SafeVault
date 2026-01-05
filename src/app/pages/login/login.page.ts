import { Component, OnInit } from '@angular/core';
import { NavController, IonicModule } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth';
import { lockClosed, backspace, happyOutline } from 'ionicons/icons';
import { addIcons } from 'ionicons';
import { NativeBiometric } from '@capgo/capacitor-native-biometric';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule]
})
export class LoginPage implements OnInit {
  pin = '';
  pinDots = [0, 1, 2, 3, 4, 5];

  constructor(
    private navCtrl: NavController,
    private auth: AuthService
  ) {
    addIcons({ lockClosed, backspace, happyOutline });
  }

  ngOnInit() {
    this.checkBiometrics();
  }

  async checkBiometrics() {
    try {
      const result = await NativeBiometric.isAvailable();
      if (result.isAvailable) {
        // Potentially auto-trigger or show button
      }
    } catch (e) {
      console.warn('Biometrics not available', e);
    }
  }

  async loginWithBiometrics() {
    try {
      const result = await NativeBiometric.verifyIdentity({
        reason: 'Unlock your vault',
        title: 'Biometric Login',
        subtitle: 'Authenticate to continue',
        description: 'Use your fingerprint or face to unlock the vault',
      });

      if (result !== undefined) {
        this.navCtrl.navigateRoot('/tabs/dashboard');
      }
    } catch (e) {
      console.error('Biometric failed', e);
    }
  }

  append(num: string) {
    if (this.pin.length < 6) {
      this.pin += num;
    }

    if (this.pin.length === 6) {
      this.login();
    }
  }

  delete() {
    if (this.pin.length > 0) {
      this.pin = this.pin.slice(0, -1);
    }
  }

  clear() {
    this.pin = '';
  }

  goToRegister() {
    this.navCtrl.navigateForward('/register');
  }

  async login() {
    // Demo PIN
    if (await this.auth.login(this.pin)) {
      this.navCtrl.navigateRoot('/tabs/dashboard');
    } else {
      // Small delay for user to see the last dot filled
      setTimeout(() => {
        if (this.pin.length === 6) {
          alert('Invalid PIN');
          this.pin = '';
        }
      }, 300);
    }
  }
}
