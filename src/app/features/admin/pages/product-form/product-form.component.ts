import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { switchMap, catchError } from 'rxjs/operators';
import { of } from 'rxjs';
import { ProductApiService, ProductBackend } from '../../../../infrastructure/api/product-api.service';
import { CategoryApiService } from '../../../../infrastructure/api/category-api.service';
import { Category } from '../../../../domain/models/category.model';
import { ToastService } from '../../../../shared/components/toast/toast.service';

@Component({
  selector: 'app-product-form',
  templateUrl: './product-form.component.html',
  styleUrls: ['./product-form.component.css']
})
export class ProductFormComponent implements OnInit {
  form: FormGroup;
  isEditMode = false;
  productId: string | null = null;
  /** Liste plate des catégories pour le <select> (racines + enfants indentés). */
  flatCategories: { id: string; label: string }[] = [];
  soumis = false;
  chargement = false;
  imageFile: File | null = null;
  imagePreview: string | null = null;
  imageError: string | null = null;
  uploadWarning = false;

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private productApi: ProductApiService,
    private categoryApi: CategoryApiService,
    private toast: ToastService
  ) {
    this.form = this.fb.group({
      name: ['', [Validators.required, Validators.maxLength(200)]],
      description: ['', Validators.maxLength(5000)],
      price: ['', [Validators.required, Validators.min(0.01)]],
      stockQty: ['', [Validators.required, Validators.min(0)]],
      categoryId: ['', Validators.required],
      sku: ['', [Validators.required, Validators.maxLength(50)]],
      isActive: [true]
    });
  }

  ngOnInit(): void {
    this.productId = this.route.snapshot.paramMap.get('id');
    this.isEditMode = !!this.productId;

    // Utilise getTree() pour obtenir la hiérarchie, puis aplatit avec indentation
    this.categoryApi.getTree().subscribe({
      next: (roots) => {
        this.flatCategories = [];
        for (const root of roots) {
          this.flatCategories.push({ id: root.id, label: root.name });
          if (root.children && root.children.length > 0) {
            for (const child of root.children) {
              this.flatCategories.push({ id: child.id, label: '  └─ ' + child.name });
            }
          }
        }
        // Pré-remplit la catégorie si un categoryId est passé en queryParam
        const preselectedCategoryId = this.route.snapshot.queryParamMap.get('categoryId');
        if (preselectedCategoryId && !this.isEditMode) {
          const match = this.flatCategories.find(c => c.id === preselectedCategoryId);
          if (match) {
            this.form.patchValue({ categoryId: preselectedCategoryId });
          }
        }
      },
      error: () => this.toast.show('Erreur chargement catégories', 'error')
    });

    if (this.isEditMode && this.productId) {
      this.chargerProduit(this.productId);
    }
  }

  get f() { return this.form.controls; }

  onNomChange(): void {
    if (this.isEditMode) return;
    const nom = this.form.get('name')?.value || '';
    const prefixe = nom.replace(/[^a-zA-Z0-9]/g, '').toUpperCase().substring(0, 3);
    const timestamp = Date.now().toString(36).toUpperCase();
    this.form.get('sku')?.setValue(prefixe ? `${prefixe}-${timestamp}` : timestamp);
  }

  private chargerProduit(id: string): void {
    this.productApi.getById(id).subscribe({
      next: (product) => {
        this.form.patchValue({
          name: product.name,
          description: product.description,
          price: product.price,
          stockQty: product.stockQty,
          categoryId: product.category?.id || '',
          sku: product.sku,
          isActive: product.isActive
        });
      },
      error: () => {
        this.toast.show('Erreur lors du chargement du produit', 'error');
        this.router.navigate(['/admin/products']);
      }
    });
  }

  private readonly TYPES_AUTORISES = [
    'image/jpeg', 'image/png', 'image/webp',
    'image/gif', 'image/avif', 'image/svg+xml'
  ];

  private readonly TAILLE_MAX = 5 * 1024 * 1024;

  onFileChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.imageError = null;
    if (input.files && input.files.length > 0) {
      const file = input.files[0];
      if (!this.TYPES_AUTORISES.includes(file.type)) {
        this.imageError = 'Format non supporté. Acceptés : JPG, PNG, WebP, GIF, AVIF, SVG';
        this.imageFile = null;
        this.imagePreview = null;
        input.value = '';
        return;
      }
      if (file.size > this.TAILLE_MAX) {
        this.imageError = 'Fichier trop lourd (max 5 Mo)';
        this.imageFile = null;
        this.imagePreview = null;
        input.value = '';
        return;
      }
      this.imageFile = file;
      const reader = new FileReader();
      reader.onload = () => {
        this.imagePreview = reader.result as string;
      };
      reader.readAsDataURL(this.imageFile);
    }
  }

  enregistrer(): void {
    this.soumis = true;
    this.uploadWarning = false;
    if (this.form.invalid) {
        const firstError = Object.keys(this.form.controls).find(k => this.form.controls[k].errors);
        if (firstError) {
            this.toast.show('Champ invalide : ' + firstError, 'error');
        }
        return;
    }

    if (this.imageError) {
      this.toast.show('Corrigez l\'erreur sur l\'image avant d\'enregistrer', 'error');
      return;
    }

    this.chargement = true;
    const data = this.form.value;

    const request = {
      sku: data.sku,
      name: data.name,
      description: data.description || '',
      price: data.price,
      stockQty: data.stockQty,
      categoryId: data.categoryId,
      isActive: data.isActive
    };

    const action = this.isEditMode
      ? this.productApi.update(this.productId!, request)
      : this.productApi.create(request);

    action.pipe(
      switchMap(product => {
        if (this.imageFile) {
          return this.productApi.uploadMedia(product.id, this.imageFile).pipe(
            catchError(() => {
              this.uploadWarning = true;
              return of(product);
            })
          );
        }
        return of(product);
      })
    ).subscribe({
      next: () => {
        const msg = this.uploadWarning
          ? 'Produit sauvegardé mais image non uploadée. Réessayez via Modifier.'
          : this.isEditMode
            ? 'Produit modifié avec succès'
            : 'Produit créé avec succès';
        this.toast.show(msg, this.uploadWarning ? 'info' : 'success');
        this.router.navigate(['/admin/products']);
      },
      error: (err) => {
        this.chargement = false;
        const msg = err.error?.message || err.message || 'Erreur lors de l\'enregistrement';
        this.toast.show(msg, 'error');
      }
    });
  }
}
