import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export interface ToastAction {
  label: string;
  callback: () => void;
}

export interface Toast {
  id: number;
  message: string;
  type: 'success' | 'error' | 'info';
  action?: ToastAction;
}

@Injectable({ providedIn: 'root' })
export class ToastService {
  private _toasts = new BehaviorSubject<Toast[]>([]);
  readonly toasts$ = this._toasts.asObservable();
  private nextId = 0;

  show(message: string, type: Toast['type'] = 'success', duration = 3000, action?: ToastAction): void {
    const toast: Toast = { id: this.nextId++, message, type, action };
    const current = this._toasts.getValue();
    this._toasts.next([...current, toast]);

    setTimeout(() => this.dismiss(toast.id), action ? 8000 : duration);
  }

  dismiss(id: number): void {
    const current = this._toasts.getValue();
    this._toasts.next(current.filter(t => t.id !== id));
  }
}
