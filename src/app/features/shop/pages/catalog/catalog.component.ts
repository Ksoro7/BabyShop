import { Component, OnInit } from '@angular/core';
import { CatalogStore } from '../../store/catalog.store';
import { Observable } from 'rxjs';
import { Product } from '../../../../domain/models/product.model';

@Component({
  selector: 'app-catalog',
  templateUrl: './catalog.component.html',
  styleUrls: ['./catalog.component.css']
})
export class CatalogComponent implements OnInit {
  products$: Observable<Product[]>;
  isLoading$: Observable<boolean>;
  searchQuery = '';

  constructor(private catalogStore: CatalogStore) {
    this.products$ = this.catalogStore.products$;
    this.isLoading$ = this.catalogStore.isLoading$;
  }

  ngOnInit(): void {
    this.catalogStore.fetchProducts();
  }

  onSearch(query: string): void {
    this.searchQuery = query;
  }
}
