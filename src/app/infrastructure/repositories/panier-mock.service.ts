import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { delay } from 'rxjs/operators';

export interface ArticlePanierMock {
  id: string;
  produitId: string;
  nomProduit: string;
  imageUrl: string;
  prix: number;
  quantite: number;
  taille: string;
  couleur: string;
}

export interface PanierMock {
  id: string;
  utilisateurId: string;
  nomClient: string;
  emailClient: string;
  articles: ArticlePanierMock[];
  codePromo: string;
  montantRemise: number;
  optionLivraison: string;
  total: number;
  statut: string;
  creeLe: string;
  misAJourLe: string;
}

let PaniersMock: PanierMock[] = [
  {
    id: 'PAN-001',
    utilisateurId: '2',
    nomClient: 'Sophie Martin',
    emailClient: 'sophie@email.com',
    articles: [
      { id: 'ART-001', produitId: '1', nomProduit: 'Vernois Hooded Jacket', imageUrl: 'assets/images/product_1_1779988406937.png', prix: 100, quantite: 2, taille: 'M', couleur: 'Noir' },
      { id: 'ART-002', produitId: '2', nomProduit: 'Red Classic Dress', imageUrl: 'assets/images/product_2_1779988777351.png', prix: 100, quantite: 1, taille: 'S', couleur: 'Rouge' },
    ],
    codePromo: 'WELCOME10',
    montantRemise: 10,
    optionLivraison: 'TOMORROW',
    total: 290,
    statut: 'EN_ATTENTE',
    creeLe: new Date().toISOString(),
    misAJourLe: new Date().toISOString(),
  },
  {
    id: 'PAN-002',
    utilisateurId: '2',
    nomClient: 'Sophie Martin',
    emailClient: 'sophie@email.com',
    articles: [
      { id: 'ART-003', produitId: '3', nomProduit: 'Pointu Hooded T-shirt', imageUrl: 'assets/images/product_3_1779989091091.png', prix: 100, quantite: 3, taille: 'L', couleur: 'Blanc' },
    ],
    codePromo: '',
    montantRemise: 0,
    optionLivraison: 'TODAY',
    total: 315,
    statut: 'CONFIRME',
    creeLe: new Date(Date.now() - 86400000).toISOString(),
    misAJourLe: new Date(Date.now() - 3600000).toISOString(),
  },
  {
    id: 'PAN-003',
    utilisateurId: '3',
    nomClient: 'Jean Dupont',
    emailClient: 'jean@email.com',
    articles: [
      { id: 'ART-004', produitId: '4', nomProduit: 'NMD Runner', imageUrl: 'assets/images/product_1_1779988406937.png', prix: 230, quantite: 1, taille: 'M', couleur: 'Noir' },
      { id: 'ART-005', produitId: '5', nomProduit: 'White Sneaker', imageUrl: 'assets/images/product_1_1779988406937.png', prix: 495, quantite: 1, taille: 'L', couleur: 'Blanc' },
    ],
    codePromo: '',
    montantRemise: 0,
    optionLivraison: 'TOMORROW',
    total: 725,
    statut: 'LIVRE',
    creeLe: new Date(Date.now() - 604800000).toISOString(),
    misAJourLe: new Date(Date.now() - 172800000).toISOString(),
  },
];

@Injectable({ providedIn: 'root' })
export class PanierMockService {
  private prochainIdPanier = 4;
  private prochainIdArticle = 6;

  obtenirTous(): Observable<PanierMock[]> {
    return of([...PaniersMock]).pipe(delay(300));
  }

  obtenirParId(id: string): Observable<PanierMock | undefined> {
    const trouve = PaniersMock.find(p => p.id === id);
    return of(trouve ? { ...trouve } : undefined).pipe(delay(200));
  }

  creer(panier: Partial<PanierMock>): Observable<PanierMock> {
    const nouveau: PanierMock = {
      id: `PAN-${String(this.prochainIdPanier++).padStart(3, '0')}`,
      utilisateurId: panier.utilisateurId || '2',
      nomClient: panier.nomClient || 'Nouveau client',
      emailClient: panier.emailClient || '',
      articles: panier.articles || [],
      codePromo: panier.codePromo || '',
      montantRemise: panier.montantRemise || 0,
      optionLivraison: panier.optionLivraison || 'TOMORROW',
      total: panier.total || 0,
      statut: panier.statut || 'EN_ATTENTE',
      creeLe: new Date().toISOString(),
      misAJourLe: new Date().toISOString(),
    };
    PaniersMock.unshift(nouveau);
    return of(nouveau).pipe(delay(300));
  }

  mettreAJour(id: string, panier: Partial<PanierMock>): Observable<PanierMock | undefined> {
    const index = PaniersMock.findIndex(p => p.id === id);
    if (index === -1) return of(undefined).pipe(delay(200));
    PaniersMock[index] = { ...PaniersMock[index], ...panier, misAJourLe: new Date().toISOString() };
    return of({ ...PaniersMock[index] }).pipe(delay(300));
  }

  supprimer(id: string): Observable<boolean> {
    const index = PaniersMock.findIndex(p => p.id === id);
    if (index === -1) return of(false).pipe(delay(200));
    PaniersMock.splice(index, 1);
    return of(true).pipe(delay(300));
  }

  ajouterArticle(panierId: string, article: Partial<ArticlePanierMock>): Observable<PanierMock | undefined> {
    const panier = PaniersMock.find(p => p.id === panierId);
    if (!panier) return of(undefined).pipe(delay(200));
    const nouvelArticle: ArticlePanierMock = {
      id: `ART-${String(this.prochainIdArticle++).padStart(3, '0')}`,
      produitId: article.produitId || '',
      nomProduit: article.nomProduit || '',
      imageUrl: article.imageUrl || '',
      prix: article.prix || 0,
      quantite: article.quantite || 1,
      taille: article.taille || '',
      couleur: article.couleur || '',
    };
    panier.articles.push(nouvelArticle);
    panier.total = panier.articles.reduce((sum, a) => sum + a.prix * a.quantite, 0);
    panier.misAJourLe = new Date().toISOString();
    return of({ ...panier }).pipe(delay(300));
  }

  supprimerArticle(panierId: string, articleId: string): Observable<PanierMock | undefined> {
    const panier = PaniersMock.find(p => p.id === panierId);
    if (!panier) return of(undefined).pipe(delay(200));
    panier.articles = panier.articles.filter(a => a.id !== articleId);
    panier.total = panier.articles.reduce((sum, a) => sum + a.prix * a.quantite, 0);
    panier.misAJourLe = new Date().toISOString();
    return of({ ...panier }).pipe(delay(300));
  }

  mettreAJourQuantite(panierId: string, articleId: string, quantite: number): Observable<PanierMock | undefined> {
    const panier = PaniersMock.find(p => p.id === panierId);
    if (!panier) return of(undefined).pipe(delay(200));
    const article = panier.articles.find(a => a.id === articleId);
    if (!article) return of(undefined).pipe(delay(200));
    article.quantite = Math.max(1, quantite);
    panier.total = panier.articles.reduce((sum, a) => sum + a.prix * a.quantite, 0);
    panier.misAJourLe = new Date().toISOString();
    return of({ ...panier }).pipe(delay(300));
  }
}
