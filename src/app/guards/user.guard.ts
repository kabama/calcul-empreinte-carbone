import { Injectable } from '@angular/core';
import { CanActivate, Router, UrlTree } from '@angular/router';
import { UserService } from '../services/user.service';

@Injectable({ providedIn: 'root' })
export class UserGuard implements CanActivate {
  constructor(
    private readonly userService: UserService,
    private readonly router: Router,
  ) {}

  public async canActivate(): Promise<boolean | UrlTree> {
    const nom = await this.userService.getUsername();

    if (nom !== '') {
      return true;
    }

    return this.router.createUrlTree(['/']);
  }
}
