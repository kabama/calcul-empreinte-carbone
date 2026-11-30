import { Routes } from '@angular/router';
import { UserGuard } from './guards/user.guard';
import { HomeComponent } from './home/home.component';
import { ProfileComponent } from './profile/profile.component';
import { SummaryComponent } from './summary/summary.component';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'summary', component: SummaryComponent, canActivate: [UserGuard] },
  { path: 'profile/:nom', component: ProfileComponent, canActivate: [UserGuard] },
];
