import { Component, OnInit } from '@angular/core';
import { NavController, IonicModule } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth';
import { StorageService } from '../../services/storage';
import { EncryptionService } from '../../services/encryption';
import { addIcons } from 'ionicons';
import {
    searchOutline,
    add,
    shieldCheckmark,
    copyOutline,
    shieldCheckmarkOutline,
    keyOutline,
    settings,
    appsOutline,
    logOutOutline
} from 'ionicons/icons';

@Component({
    selector: 'app-dashboard',
    templateUrl: './dashboard.page.html',
    styleUrls: ['./dashboard.page.scss'],
    standalone: true,
    imports: [IonicModule, CommonModule, FormsModule]
})
export class DashboardPage implements OnInit {
    searchQuery = '';
    selectedFilter = 'All';
    filters = ['All', 'Logins', 'Cards', 'Notes'];

    vaultItems: any[] = [];
    filteredItems: any[] = [];

    constructor(
        private navCtrl: NavController,
        private auth: AuthService,
        private storage: StorageService,
        private encryption: EncryptionService
    ) {
        addIcons({
            searchOutline,
            add,
            shieldCheckmark,
            copyOutline,
            shieldCheckmarkOutline,
            keyOutline,
            settings,
            appsOutline,
            logOutOutline
        });
    }

    ngOnInit() {
        this.loadVault();
    }

    ionViewWillEnter() {
        this.loadVault();
    }

    async loadVault() {
        const key = this.auth.getKey();
        if (!key) return;

        const encryptedData = await this.storage.get('vault_items');
        if (encryptedData) {
            try {
                const json = this.encryption.decrypt(encryptedData, key);
                if (json) {
                    this.vaultItems = JSON.parse(json);
                    this.applyFilters();
                }
            } catch (e) {
                console.error('Error loading vault', e);
            }
        }
    }

    applyFilters() {
        this.filteredItems = this.vaultItems.filter(item => {
            const matchesSearch = item.title.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
                (item.username && item.username.toLowerCase().includes(this.searchQuery.toLowerCase()));

            const matchesFilter = this.selectedFilter === 'All' ||
                (item.type && item.type.toLowerCase() === this.selectedFilter.toLowerCase()) ||
                (this.selectedFilter === 'Logins' && item.type === 'Login');

            return matchesSearch && matchesFilter;
        });
    }

    onSearchChange() {
        this.applyFilters();
    }

    setFilter(filter: string) {
        this.selectedFilter = filter;
        this.applyFilters();
    }

    addCredential() {
        this.navCtrl.navigateForward('/add-credential');
    }

    viewDetails(id: number) {
        this.navCtrl.navigateForward(`/credential-details/${id}`);
    }

    logout() {
        this.auth.logout();
        this.navCtrl.navigateRoot('/login');
    }

    getIconForType(type: string) {
        if (!type) return 'key-outline';
        switch (type.toLowerCase()) {
            case 'card':
            case 'cards': return 'card-outline';
            case 'document':
            case 'notes': return 'document-text-outline';
            case 'bank': return 'business-outline';
            default: return 'key-outline';
        }
    }

    copyToClipboard(text: string) {
        if (!text && this.vaultItems.length > 0) return; // Basic safety
        navigator.clipboard.writeText(text || '');
    }
}
