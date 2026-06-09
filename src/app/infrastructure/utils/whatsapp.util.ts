import { CartItem } from '../../domain/models/cart-item.model';

export type DeliveryOption = 'TODAY' | 'TOMORROW';

export class WhatsAppUtil {
  private static readonly PHONE_NUMBER = '33152778548';

  static generateOrderMessage(
    items: CartItem[],
    total: number,
    deliveryOption: DeliveryOption,
    notes?: string
  ): string {
    const lines: string[] = [
      'Bonjour BabyShop, je souhaite commander :',
      '',
    ];

    items.forEach(item => {
      lines.push(
        `- ${item.product.name} x${item.quantity} — ${(item.product.price * item.quantity).toFixed(2)} FCFA`
      );
    });

    lines.push('');
    lines.push(`Total : ${total.toFixed(2)} FCFA`);
    lines.push(`Nom : ${notes || ''}`);
    lines.push(`Email : ${notes || ''}`);

    return lines.join('\n');
  }

  static generateOrderMessageWithClient(
    items: { productName: string; quantity: number; unitPrice: number }[],
    total: number,
    clientName: string,
    clientEmail: string
  ): string {
    const lines: string[] = [
      'Bonjour BabyShop, je souhaite commander :',
      '',
    ];

    items.forEach(item => {
      lines.push(
        `- ${item.productName} x${item.quantity} — ${item.unitPrice} FCFA`
      );
    });

    lines.push('');
    lines.push(`Total : ${total.toFixed(2)} FCFA`);
    lines.push(`Nom : ${clientName}`);
    lines.push(`Email : ${clientEmail}`);

    return lines.join('\n');
  }

  static openWhatsApp(message: string): void {
    const encoded = encodeURIComponent(message);
    window.open(`https://wa.me/${this.PHONE_NUMBER}?text=${encoded}`, '_blank');
  }
}
