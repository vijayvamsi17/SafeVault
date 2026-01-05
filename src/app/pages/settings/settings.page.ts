import { Component, OnInit } from '@angular/core';
import { NavController, IonicModule, AlertController, ToastController } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth';
import { StorageService } from '../../services/storage';
import { addIcons } from 'ionicons';
import {
    arrowBack,
    lockClosed,
    fingerPrint,
    cloudUpload,
    sync,
    trash,
    chevronForward,
    shieldCheckmark
} from 'ionicons/icons';

@Component({
    selector: 'app-settings',
    templateUrl: './settings.page.html',
    styleUrls: ['./settings.page.scss'],
    standalone: true,
    imports: [IonicModule, CommonModule]
})
export class SettingsPage implements OnInit {
    faceIdEnabled = true;
    appVersion = 'v1.0.4';
    buildNumber = '220';

    constructor(
        private navCtrl: NavController,
        private auth: AuthService,
        private storage: StorageService,
        private alertCtrl: AlertController,
        private toastCtrl: ToastController
    ) {
        addIcons({
            arrowBack,
            lockClosed,
            fingerPrint,
            cloudUpload,
            sync,
            trash,
            chevronForward,
            shieldCheckmark
        });
    }

    ngOnInit() { }

    goBack() {
        this.navCtrl.back();
    }

    async changePassword() {
        const toast = await this.toastCtrl.create({
            message: 'Change Password feature coming soon',
            duration: 2000,
            color: 'primary',
            position: 'bottom'
        });
        toast.present();
    }

    toggleFaceId(event: any) {
        this.faceIdEnabled = event.detail.checked;
    }

    async backupVault() {
        const toast = await this.toastCtrl.create({
            message: 'Vault backup started...',
            duration: 2000,
            color: 'success',
            position: 'bottom'
        });
        toast.present();
    }

    async syncDevices() {
        const toast = await this.toastCtrl.create({
            message: 'Syncing devices...',
            duration: 2000,
            color: 'primary',
            position: 'bottom'
        });
        toast.present();
    }

    async confirmDeleteVault() {
        const alert = await this.alertCtrl.create({
            header: 'Delete Vault?',
            message: 'This will permanently erase all your saved credentials. This action cannot be undone.',
            cssClass: 'custom-alert danger-alert',
            buttons: [
                {
                    text: 'Cancel',
                    role: 'cancel'
                },
                {
                    text: 'Delete Everything',
                    role: 'destructive',
                    handler: () => {
                        this.deleteVault();
                    }
                }
            ]
        });
        await alert.present();
    }

    async deleteVault() {
        await this.storage.clear();
        const toast = await this.toastCtrl.create({
            message: 'Vault has been permanently deleted',
            duration: 3000,
            color: 'danger',
            position: 'bottom'
        });
        toast.present();
        this.navCtrl.navigateRoot('/register');
    }

    logout() {
        this.auth.logout();
        this.navCtrl.navigateRoot('/login');
    }
}
