import { HttpClient } from '@angular/common/http';
import { Injectable, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { UserService } from './user.service';

export type TypeVoyage = 'voiture' | 'train' | 'avion';

export interface Voyage {
  distanceKm: number;
  consommationPour100Km?: number;
  date: string;
  type?: TypeVoyage;
}

type VoyageEnregistre = {
  distanceKm: number;
  date: string;
  consommationPour100Km: number | null;
  quantiteCO2: number;
};

type ResumeApi = {
  distanceKm: number | null;
  consommationPour100Km: number | null;
  quantiteCO2Totale: number | null;
  litresTotaux: number | null;
};

@Injectable({ providedIn: 'root' })
export class CarbonFootprintComputeService {
  private readonly apiUrl = 'http://localhost:8080';
  private readonly versionVoyages = signal(0);

  constructor(
    private readonly userService: UserService,
    private readonly http: HttpClient,
  ) {}

  async getVoyages(): Promise<VoyageEnregistre[]> {
    this.versionVoyages();
    const params = await this.getParametresUtilisateur();
    const response = await firstValueFrom(
      this.http.get<{ voyages: VoyageEnregistre[] }>(`${this.apiUrl}/listerVoyages`, { params }),
    );
    if (!Array.isArray(response?.voyages)) {
      throw new Error('L’API n’a pas renvoyé de liste de voyages.');
    }
    return response.voyages;
  }

  async addVoyage(voyage: Voyage): Promise<{ message: string }> {
    const params = await this.getParametresUtilisateur();
    const { type = 'voiture', ...donnees } = voyage;
    const response = await firstValueFrom(this.http.post<{ message: string }>(
      `${this.apiUrl}/ajouterVoyage`,
      { ...donnees, typeVoyage: type },
      { params },
    ));
    this.versionVoyages.update(version => version + 1);
    return response;
  }

  async getResumeVoyages() {
    const params = await this.getParametresUtilisateur();
    const resume = await firstValueFrom(
      this.http.get<ResumeApi>(`${this.apiUrl}/getResumeVoyages`, { params }),
    );
    return {
      distanceTotaleKm: resume.distanceKm ?? 0,
      consommationMoyenne: resume.consommationPour100Km ?? 0,
      quantiteTotaleCO2: resume.quantiteCO2Totale ?? 0,
      litresTotaux: resume.litresTotaux ?? 0,
    };
  }

  private async getParametresUtilisateur(): Promise<{ utilisateurID: string }> {
    const utilisateurID = await this.userService.getUserId();
    if (!utilisateurID) {
      throw new Error('Connectez-vous pour accéder aux voyages.');
    }
    return { utilisateurID };
  }
}
