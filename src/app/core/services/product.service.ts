import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { catchError, finalize, map, tap } from 'rxjs/operators';
import { ProductApiService, ProductBackend, ProductRequest, SpringPage } from '../../infrastructure/api/product-api.service';
import { ToastService } from '../../shared/components/toast/toast.service';

export interface PageMeta {
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
  empty: boolean;
}

export interface ProductSimplifie {
  id: string;
  nom: string;
  description: string;
  prix: number;
  stock: number;
  categorie: string;
  imageUrl: string;
  actif: boolean;
  creeLe: string;
}

function mapperProduit(p: ProductBackend): ProductSimplifie {
  return {
    id: p.id,
    nom: p.name,
    description: p.description || '',
    prix: p.price,
    stock: p.stockQty,
    categorie: p.category?.name || '',
    imageUrl: p.mediaList && p.mediaList.length > 0 ? p.mediaList[0].url : '',
    actif: p.isActive,
    creeLe: p.createdAt,
  };
}

@Injectable({ providedIn: 'root' })
export class ProductService {
  private _produits = new BehaviorSubject<ProductSimplifie[]>([]);
  private _chargement = new BehaviorSubject<boolean>(false);
  private _pagination = new BehaviorSubject<PageMeta>({
    page: 0, size: 20, totalElements: 0, totalPages: 0, first: true, last: true, empty: true,
  });

  readonly produits$: Observable<ProductSimplifie[]> = this._produits.asObservable();
  readonly chargement$: Observable<boolean> = this._chargement.asObservable();
  readonly pagination$: Observable<PageMeta> = this._pagination.asObservable();

  private pageCourante = 0;
  private taillePage = 20;
  private motCle?: string;

  constructor(
    private api: ProductApiService,
    private toast: ToastService
  ) {}

  chargerProduits(page = 0, size = 20, keyword?: string): void {
    this.pageCourante = page;
    this.taillePage = size;
    this.motCle = keyword;
    this._chargement.next(true);

    this.api.getAll(page, size, keyword).pipe(
      tap((reponse: SpringPage<ProductBackend>) => {
        this._produits.next(reponse.content.map(mapperProduit));
        this._pagination.next({
          page: reponse.number,
          size: reponse.size,
          totalElements: reponse.totalElements,
          totalPages: reponse.totalPages,
          first: reponse.first,
          last: reponse.last,
          empty: reponse.empty,
        });
      }),
      finalize(() => this._chargement.next(false)),
      catchError((err) => {
        this.toast.show('Erreur lors du chargement des produits.', 'error');
        return of(null);
      })
    ).subscribe();
  }

  obtenirProduit(id: string): Observable<ProductBackend> {
    this._chargement.next(true);
    return this.api.getById(id).pipe(
      finalize(() => this._chargement.next(false)),
      catchError((err) => {
        this.toast.show('Erreur lors du chargement du produit.', 'error');
        throw err;
      })
    );
  }

  creerProduit(requete: ProductRequest): Observable<ProductBackend> {
    return this.api.create(requete).pipe(
      tap(() => {
        this.toast.show('Produit créé avec succès.', 'success');
        this.chargerProduits(this.pageCourante, this.taillePage, this.motCle);
      }),
      catchError((err) => {
        this.toast.show('Erreur lors de la création du produit.', 'error');
        throw err;
      })
    );
  }

  modifierProduit(id: string, requete: ProductRequest): Observable<ProductBackend> {
    return this.api.update(id, requete).pipe(
      tap(() => {
        this.toast.show('Produit modifié avec succès.', 'success');
        this.chargerProduits(this.pageCourante, this.taillePage, this.motCle);
      }),
      catchError((err) => {
        this.toast.show('Erreur lors de la modification du produit.', 'error');
        throw err;
      })
    );
  }

  supprimerProduit(id: string): Observable<void> {
    return this.api.supprimer(id).pipe(
      map(() => void 0),
      tap(() => {
        this.toast.show('Produit supprimé avec succès.', 'success');
        this.chargerProduits(this.pageCourante, this.taillePage, this.motCle);
      }),
      catchError((err) => {
        this.toast.show('Erreur lors de la suppression du produit.', 'error');
        throw err;
      })
    );
  }
}
