import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToastComponent } from './components/toast/toast.component';
import { ConfirmModalComponent } from './components/modal/confirm-modal.component';
import { SpinnerComponent } from './components/spinner/spinner.component';
import { LazyImgDirective } from './directives/lazy-img.directive';
import { PrixFcfaPipe } from './pipes/prix-fcfa.pipe';

@NgModule({
  declarations: [ToastComponent, ConfirmModalComponent, SpinnerComponent, LazyImgDirective, PrixFcfaPipe],
  imports: [CommonModule],
  exports: [ToastComponent, ConfirmModalComponent, SpinnerComponent, LazyImgDirective, PrixFcfaPipe]
})
export class SharedModule { }
