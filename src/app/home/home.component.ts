import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { UserService } from '../services/user.service';

@Component({
  selector: 'app-home',
  imports: [FormsModule],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css'
})
export class HomeComponent implements OnInit {
  public login = '';
  public rememberMe = false;
  public motDePasse = '';
  public soumissionTentee = false;
  public inscriptionEnCours = false;
  public connexionEnCours = false;
  public erreurConnexion = '';
  public erreurInscription = '';
  public inscriptionReussie = false;

  constructor(
    private readonly userService: UserService,
    private readonly router: Router,
  ) {}

  public ngOnInit(): void {
    void this.autoLogin();
  }

  public async autoLogin(): Promise<void> {
    this.connexionEnCours = true;
    try {
      if (await this.userService.autologin()) {
        await this.router.navigate(['/summary']);
      }
    } catch {
      this.erreurConnexion = 'La reconnexion automatique a échoué. Connecte-toi avec tes identifiants.';
    } finally {
      this.connexionEnCours = false;
    }
  }

  public get loginTropCourt(): boolean {
    return this.login.trim().length < 3;
  }

  public get motDePasseTropCourt(): boolean {
    return this.motDePasse.length < 6;
  }

  public async subscribeUser(): Promise<void> {
    if (this.inscriptionEnCours || this.connexionEnCours) {
      return;
    }

    this.erreurInscription = '';
    this.erreurConnexion = '';
    this.inscriptionReussie = false;
    this.soumissionTentee = true;
    if (this.loginTropCourt || this.motDePasseTropCourt) {
      return;
    }

    this.soumissionTentee = false;
    this.inscriptionEnCours = true;
    try {
      await this.userService.register(this.login.trim(), this.motDePasse);
      this.inscriptionReussie = true;
    } catch (error) {
      this.erreurInscription = error instanceof HttpErrorResponse || error instanceof Error
        ? error.message
        : 'Une erreur est survenue.';
    } finally {
      this.inscriptionEnCours = false;
    }
  }

  public async loginUser(): Promise<void> {
    if (this.inscriptionEnCours || this.connexionEnCours) {
      return;
    }

    this.erreurInscription = '';
    this.erreurConnexion = '';
    this.inscriptionReussie = false;
    this.soumissionTentee = true;
    if (this.loginTropCourt || this.motDePasseTropCourt) {
      return;
    }

    this.soumissionTentee = false;
    const nom = this.login.trim();
    this.connexionEnCours = true;
    try {
      await this.userService.login(nom, this.motDePasse, this.rememberMe);
      this.motDePasse = '';
      await this.router.navigate(['/summary']);
    } catch (error) {
      this.erreurConnexion = error instanceof HttpErrorResponse || error instanceof Error
        ? error.message
        : 'Une erreur est survenue.';
    } finally {
      this.connexionEnCours = false;
    }
  }
}
