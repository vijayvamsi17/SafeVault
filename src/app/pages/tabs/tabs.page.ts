import { Component } from '@angular/core';
import { IonicModule } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { addIcons } from 'ionicons';
import { shieldCheckmark, settingsSharp, shieldCheckmarkSharp } from 'ionicons/icons';

@Component({
    selector: 'app-tabs',
    templateUrl: './tabs.page.html',
    styleUrls: ['./tabs.page.scss'],
    standalone: true,
    imports: [IonicModule, CommonModule]
})
export class TabsPage {
    constructor() {
        addIcons({ shieldCheckmark, settingsSharp, shieldCheckmarkSharp });
    }
}
