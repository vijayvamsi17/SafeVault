import { Component, OnInit } from '@angular/core';
import { NavController, IonicModule } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth';
import { addIcons } from 'ionicons';
import {
    arrowBack,
    shieldCheckmark,
    lockClosed,
    checkmarkCircle,
    happyOutline,
    shieldCheckmarkOutline
} from 'ionicons/icons';

@Component({
    selector: 'app-register',
    templateUrl: './register.page.html',
    styleUrls: ['./register.page.scss'],
    standalone: true,
    imports: [IonicModule, CommonModule, FormsModule]
})
export class RegisterPage implements OnInit {
    pin = '';
    confirmPin = '';
    enableFaceId = true;

    constructor(
        private navCtrl: NavController,
        private auth: AuthService
    ) {
        addIcons({
            arrowBack,
            shieldCheckmark,
            lockClosed,
            checkmarkCircle,
            happyOutline,
            shieldCheckmarkOutline
        });
    }

    ngOnInit() { }

    goBack() {
        this.navCtrl.back();
    }

    goToLogin() {
        this.navCtrl.navigateRoot('/login');
    }

    async createVault() {
        if (!this.pin || this.pin.length < 4) {
            alert('Please enter a valid PIN');
            return;
        }

        if (this.pin !== this.confirmPin) {
            alert('PINs do not match');
            return;
        }

        try {
            await this.auth.register(this.pin);
            // In a real app, we'd also handle the face ID preference here
            this.navCtrl.navigateRoot('/tabs/dashboard');
        } catch (e) {
            console.error('Registration failed', e);
            alert('Failed to create vault');
        }
    }
}
