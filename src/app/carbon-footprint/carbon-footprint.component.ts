import { Component, effect, signal, OnInit, AfterViewInit, DoCheck} from '@angular/core';
import {CarbonFootprintFormComponent} from './carbon-footprint-form/carbon-footprint-form.component';
import {DecimalPipe, formatDate, NgClass, NgFor} from '@angular/common';
import {CarbonFootprintComputeService} from '../services/carbon-footprint-compute.service';


@Component({
  selector: 'app-carbon-footprint',
  imports: [
    CarbonFootprintFormComponent,
    DecimalPipe,
    NgFor,
    NgClass,
  ],
  templateUrl: './carbon-footprint.component.html',
  styleUrl: './carbon-footprint.component.css'
})
export class CarbonFootprintComponent implements OnInit, AfterViewInit, DoCheck  {
  readonly voyages = signal<Awaited<ReturnType<CarbonFootprintComputeService['getVoyages']>>>([]);
  readonly resumeVoyages = signal<Awaited<ReturnType<CarbonFootprintComputeService['getResumeVoyages']>> | null>(null);
  readonly loadingVoyages = signal(false);
  readonly erreurChargement = signal(false);
  readonly messageGeneration = signal('');
  readonly generationEnCours = signal(false);

  constructor(private readonly carbonFootprintCompute: CarbonFootprintComputeService) {
    effect((onCleanup) => {
      let chargementActif = true;
      onCleanup(() => {
        chargementActif = false;
      });
      void this.loadData(() => chargementActif);
    });
  }

  private async loadData(estActif: () => boolean): Promise<void> {
    this.loadingVoyages.set(true);
    this.erreurChargement.set(false);
    try {
      const [voyages, resume] = await Promise.all([
        this.carbonFootprintCompute.getVoyages(),
        this.carbonFootprintCompute.getResumeVoyages(),
      ]);
      if (estActif()) {
        this.voyages.set(voyages);
        this.resumeVoyages.set(resume);
      }
    } catch {
      if (estActif()) {
        this.erreurChargement.set(true);
      }
    } finally {
      if (estActif()) {
        this.loadingVoyages.set(false);
      }
    }
  }

  async genererVoyage(): Promise<void> {
    if (this.generationEnCours()) {
      return;
    }

    const distanceKm = 10 + Math.floor(Math.random() * 591);
    const consommationPour100Km = (40 + Math.floor(Math.random() * 61)) / 10;

    const date = formatDate(new Date(), 'yyyy-MM-dd', 'en-US');
    this.generationEnCours.set(true);
    this.messageGeneration.set('');
    try {
      await this.carbonFootprintCompute.addVoyage({ distanceKm, consommationPour100Km, date });
      this.messageGeneration.set('Voyage enregistré.');
    } catch {
      this.messageGeneration.set('Impossible d’enregistrer le voyage.');
    } finally {
      this.generationEnCours.set(false);
    }
  }




  ngOnInit(): void {
    console.log("Initialisation du composant carbon-footprint");
  }

  ngAfterViewInit(): void {
    console.log("Initialisation de la vue");
  }

  ngDoCheck() {
    console.log(      "Verification des changements")
  }

}
