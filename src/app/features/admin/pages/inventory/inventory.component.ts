import { Component, OnInit } from '@angular/core';
import { Observable } from 'rxjs';
import { ProductApiService, ProductBackend } from '../../../../infrastructure/api/product-api.service';

export interface InventoryDisplay {
  id: string;
  productName: string;
  price: number;
  quantity: number;
  categoryName: string;
  isLowStock: boolean;
}

@Component({
  selector: 'app-inventory',
  templateUrl: './inventory.component.html',
  styleUrls: ['./inventory.component.css']
})
export class InventoryComponent implements OnInit {
  inventory$: Observable<ProductBackend[]>;

  constructor(private productApi: ProductApiService) {
    this.inventory$ = this.productApi.getAllAdmin();
  }

  ngOnInit(): void {}

  isLowStock(item: ProductBackend): boolean {
    return item.stockQty <= 10;
  }
}
