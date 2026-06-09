import { Component } from '@angular/core';
import { WhatsAppUtil } from '../../../../infrastructure/utils/whatsapp.util';

@Component({
  selector: 'app-contact',
  templateUrl: './contact.component.html',
  styleUrls: ['./contact.component.css']
})
export class ContactComponent {
  onWhatsApp(): void {
    WhatsAppUtil.openWhatsApp('Hi! I have a question about BabyShop.');
  }
}
