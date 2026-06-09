import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../../core/services/auth.service';
import { ToastService } from '../../../../shared/components/toast/toast.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent implements OnInit {
  formConnexion!: FormGroup;
  formInscription!: FormGroup;
  chargement = false;
  modeInscription = false;
  showPassword = false;
  showPasswordIns = false;

  constructor(
    private fb: FormBuilder,
    private auth: AuthService,
    private router: Router,
    private toast: ToastService
  ) {}

  ngOnInit(): void {
    this.formConnexion = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      motDePasse: ['', [Validators.required]]
    });

    this.formInscription = this.fb.group({
      firstName: ['', [Validators.required, Validators.minLength(2)]],
      lastName: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(8)]]
    });
  }

  get c() { return this.formConnexion.controls; }
  get i() { return this.formInscription.controls; }

  basculerMode(): void {
    this.modeInscription = !this.modeInscription;
    this.formConnexion.reset();
    this.formInscription.reset();
  }

  seConnecter(): void {
    if (this.formConnexion.invalid) return;
    this.chargement = true;
    const { email, motDePasse } = this.formConnexion.value;
    this.auth.connexion(email, motDePasse).subscribe({
      next: (resultat) => {
        this.chargement = false;
        if (resultat.success) {
          this.toast.show('Connexion réussie !', 'success');
          this.router.navigate([this.auth.estAdmin ? '/admin' : '/']);
        } else {
          this.toast.show(resultat.message || 'Email ou mot de passe incorrect.', 'error');
        }
      }
    });
  }

  sInscrire(): void {
    if (this.formInscription.invalid) return;
    this.chargement = true;
    const data = this.formInscription.value;

    this.auth.inscription(data).subscribe({
      next: (resultat) => {
        if (resultat.success) {
          this.toast.show('Inscription réussie !', 'success');
          this.chargement = false;
          this.router.navigate([this.auth.estAdmin ? '/admin' : '/']);
        } else {
          this.chargement = false;
          if (resultat.champs) {
            for (const [champ, message] of Object.entries(resultat.champs)) {
              const control = this.formInscription.get(champ);
              if (control) {
                control.setErrors({ backend: message });
              }
            }
          }
          if (resultat.message && !resultat.champs) {
            this.toast.show(resultat.message, 'error');
          }
        }
      }
    });
  }
}
