import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';

const REMEMBER_ME_KEY = 'calcul-empreinte-carbone.remember-me';

@Injectable({ providedIn: 'root' })
export class UserService {
  public utilisateurs: string[] = [];

  public utilisateurConnecte: string | null = null;
  public utilisateurID: string | null = null;

  constructor(private readonly http: HttpClient) {}

  public async register(login: string, password: string): Promise<boolean> {
    try {
      await firstValueFrom(this.http.post('http://localhost:8080/enregistrerUtilisateur', { login, password }));
      return true;
    } catch (error) {
      if (error instanceof HttpErrorResponse && error.status === 409) {
        throw new Error("L’utilisateur existe déjà.");
      }
      throw error;
    }
  }

  public async login(username: string, password: string, rememberMe = false): Promise<boolean> {
    const login = username.trim();
    try {
      const response = await firstValueFrom(
        this.http.post<{ utilisateurID?: string } | null>('http://localhost:8080/connexionUtilisateur', { login, password }),
      );
      const utilisateurID = response?.utilisateurID;
      if (typeof utilisateurID !== 'string' || utilisateurID.trim() === '') {
        throw new Error("L’API n’a pas renvoyé d’identifiant utilisateur.");
      }

      this.utilisateurConnecte = login;
      this.utilisateurID = utilisateurID;
      if (rememberMe) {
        localStorage.setItem(REMEMBER_ME_KEY, JSON.stringify({ utilisateurID, username: login, password }));
      } else {
        localStorage.removeItem(REMEMBER_ME_KEY);
      }
      return true;
    } catch (error) {
      if (error instanceof HttpErrorResponse && error.status === 403) {
        throw new Error("L’utilisateur n’existe pas ou le mot de passe est incorrect.");
      }
      throw error;
    }
  }

  public async autologin(): Promise<boolean> {
    const valeur = localStorage.getItem(REMEMBER_ME_KEY);
    if (!valeur) {
      return false;
    }

    let compte: { utilisateurID?: unknown; username?: unknown; password?: unknown } | null;
    try {
      compte = JSON.parse(valeur);
    } catch {
      localStorage.removeItem(REMEMBER_ME_KEY);
      return false;
    }

    if (typeof compte?.utilisateurID !== 'string' || !compte.utilisateurID
        || typeof compte.username !== 'string' || !compte.username
        || typeof compte.password !== 'string' || !compte.password) {
      localStorage.removeItem(REMEMBER_ME_KEY);
      return false;
    }

    return this.login(compte.username, compte.password, true);
  }

  public logout(): void {
    this.utilisateurConnecte = null;
    this.utilisateurID = null;
    localStorage.removeItem(REMEMBER_ME_KEY);
  }

  public getUserId(): Promise<string | null> {
    return Promise.resolve(this.utilisateurID);
  }

  public getUsername(): Promise<string> {
    return new Promise<string>((resolve) => {
      resolve(this.utilisateurConnecte ?? '');
    });
  }

  public ajouter(nom: string): void {
    const nomNettoye = nom.trim();

    if (nomNettoye.length > 0) {
      this.utilisateurs.push(nomNettoye);
    }
  }

  public supprimer(nom: string): void {
    const index = this.utilisateurs.indexOf(nom);

    if (index !== -1) {
      this.utilisateurs.splice(index, 1);
    }
  }
}
