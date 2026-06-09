/**
 * @file    environment.ts
 * @change  [WHATSAPP] Ajout whatsappNumber pour la redirection WhatsApp - 2026-06-07
 */
export const environment = {
  production: false,
  apiBaseUrl: 'https://babyshop-backend-2qhb.onrender.com/api',
  /** Numéro WhatsApp du vendeur au format international (sans + dans l'URL). */
  whatsappNumber: '2250152778548',
  /** Nom du commercial affiché dans le message WhatsApp de commande. */
  commercialName: 'RaBiShop'
};
