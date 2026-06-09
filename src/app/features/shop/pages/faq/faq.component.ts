import { Component } from '@angular/core';

interface FaqItem {
  q: string;
  a: string;
  open: boolean;
}

@Component({
  selector: 'app-faq',
  templateUrl: './faq.component.html',
  styleUrls: ['./faq.component.css']
})
export class FaqComponent {
  items: FaqItem[] = [
    { q: 'How long does delivery take?', a: 'We offer same-day and next-day delivery options. Delivery fee is 2 000 FCFA.', open: false },
    { q: 'What is your return policy?', a: 'You can return any item within 14 days of delivery. Items must be unworn with tags attached.', open: false },
    { q: 'How can I pay?', a: 'We accept cash on delivery, Orange Money, and MTN Mobile Money.', open: false },
    { q: 'Do you deliver nationwide?', a: 'Yes, we deliver to all major cities and towns nationwide.', open: false },
    { q: 'How do I track my order?', a: 'Once your order is confirmed, you will receive updates via WhatsApp including tracking information.', open: false },
    { q: 'Can I change or cancel my order?', a: 'You can modify or cancel your order within 1 hour of placing it. Contact us via WhatsApp.', open: false },
  ];

  toggle(item: FaqItem): void {
    item.open = !item.open;
  }
}
