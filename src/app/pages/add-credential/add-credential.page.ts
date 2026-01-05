import { Component, OnInit } from '@angular/core';
import { NavController, IonicModule } from '@ionic/angular';
import { ActivatedRoute } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth';
import { StorageService } from '../../services/storage';
import { EncryptionService } from '../../services/encryption';
import { addIcons } from 'ionicons';
import {
  close,
  lockClosed,
  person,
  eye,
  eyeOff,
  add,
  business,
  card,
  documentText,
  text,
  folder,
  chatbubble,
  save,
  helpCircle
} from 'ionicons/icons';

@Component({
  selector: 'app-add-credential',
  templateUrl: './add-credential.page.html',
  styleUrls: ['./add-credential.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule]
})
export class AddCredentialPage implements OnInit {
  // General Info
  title = '';
  category = 'General';
  type = 'Login';

  // Identity / Login Details
  username = '';
  accountNumbers: Array<{ name: string, value: string }> = [];
  passwords: Array<{ name: string, label: string, value: string, show: boolean }> = [
    { name: '', label: 'Password', value: '', show: false }
  ];

  // Security Recovery
  recoveryItems: Array<{ question: string, answer: string }> = [
    { question: '', answer: '' }
  ];
  editingItemId: number | null = null;

  constructor(
    private navCtrl: NavController,
    private route: ActivatedRoute,
    private auth: AuthService,
    private storage: StorageService,
    private encryption: EncryptionService
  ) {
    addIcons({
      close, lockClosed, person, eye, eyeOff, add,
      business, card, documentText, text,
      folder, chatbubble, save, helpCircle
    });
  }

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.editingItemId = Number(id);
      this.loadItem(this.editingItemId);
    }
  }

  async loadItem(id: number) {
    const key = this.auth.getKey();
    if (!key) return;

    const encryptedData = await this.storage.get('vault_items');
    if (encryptedData) {
      try {
        const json = this.encryption.decrypt(encryptedData, key);
        if (json) {
          const items = JSON.parse(json);
          const item = items.find((i: any) => i.id === id);
          if (item) {
            this.title = item.title;
            this.category = item.category;
            this.type = item.type;
            this.username = item.username;
            this.accountNumbers = item.accountNumbers || [];
            this.passwords = (item.passwords || []).map((p: any) => ({
              name: p.name || '',
              label: p.label || 'Password',
              value: p.value || '',
              show: false
            }));

            // Handle legacy single question/answer
            if (item.recoveryItems) {
              this.recoveryItems = item.recoveryItems.map((r: any) => ({
                question: r.question || r.questionText || '',
                answer: r.answer || ''
              }));
            } else if (item.securityQuestion) {
              this.recoveryItems = [{ question: item.securityQuestion, answer: item.securityAnswer }];
            } else {
              this.recoveryItems = [{ question: '', answer: '' }];
            }
          }
        }
      } catch (e) {
        console.error('Error loading item for edit', e);
      }
    }
  }

  setType(type: string) {
    this.type = type;
  }

  addAccountNumber() {
    this.accountNumbers.push({ name: '', value: '' });
  }

  removeAccountNumber(index: number) {
    this.accountNumbers.splice(index, 1);
  }

  addPassword() {
    this.passwords.push({ name: '', label: 'Password', value: '', show: false });
  }

  removePassword(index: number) {
    if (this.passwords.length > 1) {
      this.passwords.splice(index, 1);
    }
  }

  addRecoveryItem() {
    this.recoveryItems.push({ question: '', answer: '' });
  }

  removeRecoveryItem(index: number) {
    if (this.recoveryItems.length > 1) {
      this.recoveryItems.splice(index, 1);
    }
  }

  togglePassword(index: number) {
    this.passwords[index].show = !this.passwords[index].show;
  }

  goBack() {
    this.navCtrl.back();
  }

  async save() {
    if (!this.title) {
      alert('Please enter a title');
      return;
    }

    const key = this.auth.getKey();
    if (!key) {
      this.navCtrl.navigateBack('/tabs/dashboard');
      return;
    }

    // Load existing
    let list = [];
    const encryptedData = await this.storage.get('vault_items');
    if (encryptedData) {
      try {
        const json = this.encryption.decrypt(encryptedData, key);
        if (json) list = JSON.parse(json);
      } catch (e) {
        console.error('Error loading vault', e);
      }
    }

    const itemData = {
      title: this.title,
      category: this.category,
      type: this.type,
      username: this.username,
      accountNumbers: this.accountNumbers,
      passwords: this.passwords.map(p => ({ name: p.name, label: p.label, value: p.value })),
      recoveryItems: this.recoveryItems
    };

    if (this.editingItemId) {
      const index = list.findIndex((i: any) => i.id === this.editingItemId);
      if (index !== -1) {
        list[index] = {
          ...list[index],
          ...itemData,
          updatedAt: new Date().toISOString()
        };
      }
    } else {
      const newItem = {
        id: Date.now(),
        ...itemData,
        createdAt: new Date().toISOString()
      };
      list.push(newItem);
    }

    // Save
    const newJson = JSON.stringify(list);
    const newEncrypted = this.encryption.encrypt(newJson, key);
    await this.storage.set('vault_items', newEncrypted);

    this.navCtrl.navigateBack('/tabs/dashboard');
  }
}
