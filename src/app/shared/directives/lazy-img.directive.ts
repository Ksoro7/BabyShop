import { Directive, ElementRef, Input } from '@angular/core';

@Directive({
  selector: '[appLazyImg]'
})
export class LazyImgDirective {
  @Input() appLazyImg = '';

  constructor(private el: ElementRef<HTMLImageElement>) {
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting) {
          const img = this.el.nativeElement;
          if (this.appLazyImg) {
            img.src = this.appLazyImg;
          }
          img.classList.add('loaded');
          observer.disconnect();
        }
      }, { rootMargin: '200px' });
      observer.observe(this.el.nativeElement);
    } else {
      const img = this.el.nativeElement;
      if (this.appLazyImg) {
        img.src = this.appLazyImg;
      }
    }
  }
}
