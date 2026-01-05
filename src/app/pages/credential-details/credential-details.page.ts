import { Component, OnInit } from '@angular/core';
import { NavController, IonicModule, ToastController, AlertController } from '@ionic/angular';
import { ActivatedRoute } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth';
import { StorageService } from '../../services/storage';
import { EncryptionService } from '../../services/encryption';
import { addIcons } from 'ionicons';
import {
    arrowBack,
    createOutline,
    copyOutline,
    eyeOutline,
    eyeOffOutline,
    openOutline,
    trashOutline,
    lockClosed,
    person,
    link,
    card,
    chatbubble,
    shieldCheckmark,
    folder,
    text,
    business
} from 'ionicons/icons';

@Component({
    selector: 'app-credential-details',
    templateUrl: './credential-details.page.html',
    styleUrls: ['./credential-details.page.scss'],
    standalone: true,
    imports: [IonicModule, CommonModule]
})
export class CredentialDetailsPage implements OnInit {
    item: any = null;
    showPasswords: boolean[] = [];
    showRecoveryAnswers: boolean[] = [];
    showSecurityAnswer: boolean = false; // Legacy fallback

    constructor(
        private route: ActivatedRoute,
        private navCtrl: NavController,
        private auth: AuthService,
        private storage: StorageService,
        private encryption: EncryptionService,
        private toastCtrl: ToastController,
        private alertCtrl: AlertController
    ) {
        addIcons({
            arrowBack, createOutline, copyOutline, eyeOutline,
            eyeOffOutline, openOutline, trashOutline, lockClosed,
            person, link, card, chatbubble, shieldCheckmark,
            folder, text, business
        });
    }

    ngOnInit() {
        const id = this.route.snapshot.paramMap.get('id');
        if (id) {
            this.loadItem(Number(id));
        }
    }

    async loadItem(id: number) {
        const key = this.auth.getKey();
        if (!key) {
            this.navCtrl.navigateRoot('/login');
            return;
        }

        const encryptedData = await this.storage.get('vault_items');
        if (encryptedData) {
            try {
                const json = this.encryption.decrypt(encryptedData, key);
                if (json) {
                    const items = JSON.parse(json);
                    this.item = items.find((i: any) => i.id === id);
                    if (this.item) {
                        this.showPasswords = (this.item.passwords || []).map(() => false);
                        this.showRecoveryAnswers = (this.item.recoveryItems || []).map(() => false);
                    }
                }
            } catch (e) {
                console.error('Error loading item', e);
            }
        }
    }

    goBack() {
        this.navCtrl.back();
    }

    editItem() {
        if (this.item) {
            this.navCtrl.navigateForward(`/edit-credential/${this.item.id}`);
        }
    }

    async copyToClipboard(text: string, label: string) {
        if (!text) return;
        navigator.clipboard.writeText(text);
        const toast = await this.toastCtrl.create({
            message: `${label} copied to clipboard`,
            duration: 2000,
            position: 'bottom',
            color: 'primary'
        });
        toast.present();
    }

    togglePassword(index: number) {
        this.showPasswords[index] = !this.showPasswords[index];
    }

    toggleRecoveryAnswer(index: number) {
        this.showRecoveryAnswers[index] = !this.showRecoveryAnswers[index];
    }

    openWebsite(url: string) {
        if (!url) return;
        const fullUrl = url.startsWith('http') ? url : `https://${url}`;
        window.open(fullUrl, '_blank');
    }

    async confirmDelete() {
        const alert = await this.alertCtrl.create({
            header: 'Delete Credential',
            message: 'Are you sure you want to delete this credential? This action cannot be undone.',
            cssClass: 'custom-alert',
            buttons: [
                {
                    text: 'Cancel',
                    role: 'cancel'
                },
                {
                    text: 'Delete',
                    role: 'destructive',
                    handler: () => {
                        this.deleteItem();
                    }
                }
            ]
        });
        await alert.present();
    }

    async deleteItem() {
        const key = this.auth.getKey();
        if (!key || !this.item) return;

        const encryptedData = await this.storage.get('vault_items');
        if (encryptedData) {
            try {
                const json = this.encryption.decrypt(encryptedData, key);
                if (json) {
                    let items = JSON.parse(json);
                    items = items.filter((i: any) => i.id !== this.item.id);
                    const newJson = JSON.stringify(items);
                    const newEncrypted = this.encryption.encrypt(newJson, key);
                    await this.storage.set('vault_items', newEncrypted);
                    this.navCtrl.navigateRoot('/tabs/dashboard');
                }
            } catch (e) {
                console.error('Error deleting item', e);
            }
        }
    }

    getMaskedValue(value: string, show: boolean): string {
        if (!value) return '';
        return show ? value : '••••••••••••';
    }

    getIconForType(type: string) {
        if (!type) return 'lock-closed';
        switch (type.toLowerCase()) {
            case 'card': return 'card';
            case 'bank': return 'business';
            case 'document': return 'document-text';
            default: return 'lock-closed';
        }
    }
}
