import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { NavigationEnd, Router } from '@angular/router';
import { filter, firstValueFrom } from 'rxjs';
import { AppComponent } from './app.component';
import { appConfig } from './app.config';
import { UserService } from './services/user.service';

describe('AppComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [...appConfig.providers, provideHttpClientTesting()],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it(`should have the 'calcul-empreinte-carbone' title`, () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    expect(app.title).toEqual('calcul-empreinte-carbone');
  });

  it('should open the summary after signing in from the home page', async () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const router = TestBed.inject(Router);

    expect(await router.navigateByUrl('/')).toBeTrue();
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(router.url).toBe('/');
    expect(compiled.querySelector('app-home h1')?.textContent).toContain('Bienvenue');
    await fixture.whenStable();
    fixture.detectChanges();
    const usernameInput = compiled.querySelector<HTMLInputElement>('app-home input[name="login"]')!;
    const passwordInput = compiled.querySelector<HTMLInputElement>('app-home input[type="password"]')!;
    const profileButton = compiled.querySelector<HTMLButtonElement>('app-home button[type="submit"]')!;

    profileButton.click();
    fixture.detectChanges();
    const errors = compiled.querySelector('app-home [role="alert"]');
    expect(errors?.textContent).toContain('au moins 3 caractères');
    expect(errors?.textContent).toContain('au moins 6 caractères');
    expect(router.url).toBe('/');
    usernameInput.value = 'Marie';
    usernameInput.dispatchEvent(new Event('input'));
    passwordInput.value = 'mot-de-passe';
    passwordInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    const navigation = firstValueFrom(router.events.pipe(filter(event => event instanceof NavigationEnd)));
    profileButton.click();
    const request = TestBed.inject(HttpTestingController).expectOne({
      method: 'POST',
      url: 'http://localhost:8080/connexionUtilisateur',
    });
    expect(request.request.body).toEqual({ login: 'Marie', password: 'mot-de-passe' });
    request.flush({ utilisateurID: 'marie-id' });
    await navigation;
    fixture.detectChanges();

    expect(router.url).toBe('/summary');
    expect(compiled.querySelector('app-summary')).not.toBeNull();
    expect(TestBed.inject(UserService).utilisateurID).toBe('marie-id');
  });

  for (const url of ['/summary', '/profile/Jean']) {
    it(`should redirect ${url} to home without a username`, async () => {
      const fixture = TestBed.createComponent(AppComponent);
      fixture.detectChanges();
      const router = TestBed.inject(Router);

      await router.navigateByUrl(url);
      fixture.detectChanges();

      const compiled = fixture.nativeElement as HTMLElement;
      expect(router.url).toBe('/');
      expect(compiled.querySelector('app-home')).not.toBeNull();
    });
  }

  it('should open the signed-in user profile from the summary', async () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const router = TestBed.inject(Router);

    const connexion = TestBed.inject(UserService).login('Jean', 'mot-de-passe');
    TestBed.inject(HttpTestingController).expectOne('http://localhost:8080/connexionUtilisateur')
      .flush({ utilisateurID: 'jean-id' });
    await connexion;
    expect(await router.navigateByUrl('/summary')).toBeTrue();
    fixture.detectChanges();
    await fixture.whenStable();

    const compiled = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
    expect(compiled.querySelector('app-header h1')?.textContent).toBe('Bienvenue Jean');
    const profileButton = compiled.querySelector<HTMLButtonElement>('app-header button')!;
    expect(profileButton.textContent).toContain('Voir mon profil');
    const navigation = firstValueFrom(router.events.pipe(filter(event => event instanceof NavigationEnd)));
    profileButton.click();
    await navigation;
    fixture.detectChanges();

    expect(router.url).toBe('/profile/Jean');
    expect(compiled.querySelector('app-profile h1')?.textContent).toBe('Profil de Jean');
  });
});
