import { provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';

import { CarbonFootprintComputeService } from './carbon-footprint-compute.service';

describe('CarbonFootprintComputeService', () => {
  let service: CarbonFootprintComputeService;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient()] });
    service = TestBed.inject(CarbonFootprintComputeService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
