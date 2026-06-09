/**
 * @file    contact.component.ts
 * @change  [WHATSAPP] Adaptation au nouveau signature openWhatsApp - 2026-06-07
 */

import { Component } from '@angular/core';
import { WhatsAppUtil } from '../../../../infrastructure/utils/whatsapp.util';
import { environment } from '../../../../../environments/environment';

@Component({
  selector: 'app-contact',
  templateUrl: './contact.component.html',
  styleUrls: ['./contact.component.css']
})
export class ContactComponent {
  onWhatsApp(): void {
    WhatsAppUtil.openWhatsApp('Bonjour RaBiShop, j\'ai une question.', environment.whatsappNumber);
  }
}
