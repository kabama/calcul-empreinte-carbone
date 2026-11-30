import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CarbonFootprintComputeService } from '../../services/carbon-footprint-compute.service';
import type { TypeVoyage } from '../../services/carbon-footprint-compute.service';

@Component({
  selector: 'app-carbon-footprint-form',
  imports: [FormsModule],
  templateUrl: './carbon-footprint-form.component.html',
  styleUrl: './carbon-footprint-form.component.css'
})
export class CarbonFootprintFormComponent {
  distanceKm: number | null = null;
  consommationPour100Km: number | null = null;
  date = '';
  typeVoyage: TypeVoyage | '' = 'voiture';
  erreur = '';
  enregistrementEnCours = false;
  voyageEnregistre = false;

  constructor(private readonly carbonFootprintCompute: CarbonFootprintComputeService) {}

  get peutAjouterVoyage(): boolean {
    return !this.enregistrementEnCours
      && this.estNombrePositif(this.distanceKm)
      && this.date !== ''
      && this.typeVoyage !== ''
      && (this.typeVoyage !== 'voiture' || this.estNombrePositif(this.consommationPour100Km));
  }

  async addVoyage(): Promise<void> {
    if (this.enregistrementEnCours) {
      return;
    }

    this.voyageEnregistre = false;
    const { distanceKm, consommationPour100Km, date, typeVoyage } = this;

    if (!this.estNombrePositif(distanceKm)) {
      this.erreur = 'Saisissez une distance supérieure à 0 km.';
      return;
    }

    if (!date) {
      this.erreur = 'Saisissez la date du voyage.';
      return;
    }

    if (!typeVoyage) {
      this.erreur = 'Choisissez un moyen de transport.';
      return;
    }

    if (typeVoyage === 'voiture' && !this.estNombrePositif(consommationPour100Km)) {
      this.erreur = 'Saisissez une consommation supérieure à 0 L/100 km.';
      return;
    }

    this.erreur = '';
    this.enregistrementEnCours = true;
    try {
      await this.carbonFootprintCompute.addVoyage({
        distanceKm,
        date,
        type: typeVoyage,
        consommationPour100Km: typeVoyage === 'voiture' ? consommationPour100Km ?? undefined : undefined,
      });
      this.voyageEnregistre = true;
    } catch {
      this.erreur = 'Impossible d’enregistrer le voyage.';
      return;
    } finally {
      this.enregistrementEnCours = false;
    }

    this.distanceKm = null;
    this.consommationPour100Km = null;
    this.date = '';
    this.typeVoyage = 'voiture';
    this.erreur = '';
  }

  private estNombrePositif(valeur: number | null): valeur is number {
    return valeur !== null && Number.isFinite(valeur) && valeur > 0;
  }
}
