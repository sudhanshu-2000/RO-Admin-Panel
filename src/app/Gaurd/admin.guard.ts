import { inject } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivateFn, Router, RouterStateSnapshot, UrlTree } from '@angular/router';
import { Observable, map } from 'rxjs';
import { AdminService } from '../service/admin.service';

export const AdminGuard: CanActivateFn = (
  route: ActivatedRouteSnapshot,
  state: RouterStateSnapshot
): boolean | UrlTree | Observable<boolean | UrlTree> | Promise<boolean | UrlTree> => {
  const router = inject(Router);
  const adminService = inject(AdminService);

  const token = sessionStorage.getItem('TLWA-token');

  if (token) {
    try {
      const payload = atob(token.split('.')[1]);
      const parsedPayload = JSON.parse(payload);

      // Check if token is expired
      if (!(parsedPayload.exp > Date.now() / 1000)) {
        return adminService.logout().pipe(
          map((result: any) => {
            if (result.status === true) {
              sessionStorage.removeItem('foo');
              sessionStorage.removeItem('TLWA-username');
              sessionStorage.removeItem('TLWA-token');
              return router.createUrlTree(['/login']);
            }
            return false; // In case logout fails
          })
        );
      }
    } catch (error) {
      console.error('Error decoding token:', error);
      return router.createUrlTree(['/login']);
    }
  } else {
    return router.createUrlTree(['/login']);
  }
  return true;
};