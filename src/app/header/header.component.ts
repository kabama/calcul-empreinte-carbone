import { AsyncPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { UserService } from '../services/user.service';

@Component({
  selector: 'app-header',
  imports: [AsyncPipe, RouterLink],
  templateUrl: './header.component.html',
  styleUrl: './header.component.css',
})
export class HeaderComponent {
  private readonly userService = inject(UserService);
  private readonly router = inject(Router);
  readonly utilisateurConnecte = this.userService.getUsername();

  logout(): void {
    this.userService.logout();
    void this.router.navigate(['/']);
  }
}
