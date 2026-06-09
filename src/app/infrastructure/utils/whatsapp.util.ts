/**
 * @file    whatsapp.util.ts
 * @change  [WHATSAPP] Paramétrage du numéro, window.location.href pour fiabilité - 2026-06-07
 */

export class WhatsAppUtil {
  /**
   * Ouvre WhatsApp (mobile app ou web) avec un message pré-rempli.
   * Utilise window.location.href pour garantir la redirection (pas de fenêtre
   * que l'utilisateur pourrait fermer).
   *
   * @param message      Texte du message (non encodé)
   * @param phoneNumber  Numéro au format international, sans '+' (ex: 2250152778548)
   */
  static openWhatsApp(message: string, phoneNumber: string): void {
    const encoded = encodeURIComponent(message);
    window.location.href = `https://wa.me/${phoneNumber}?text=${encoded}`;
  }
}
