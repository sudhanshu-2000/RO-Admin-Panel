import { inject } from '@angular/core';
import { CanActivateFn, Router, UrlTree, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { Observable, of } from 'rxjs';
import { map, catchError, take } from 'rxjs/operators';
import { AdminService } from '../service/admin.service';

export const MenuGuard: CanActivateFn = (
  route: ActivatedRouteSnapshot,
  state: RouterStateSnapshot
): boolean | UrlTree | Observable<boolean | UrlTree> => {
  const adminService = inject(AdminService);
  const router = inject(Router);
  const requestedUrl = state.url;

  // Synchronous check
  const menuData = adminService.getMenuData();
  if (menuData.length > 0) {
    const isRouteAllowed = menuData.some((menuItem) => menuItem.url === requestedUrl);
    if (isRouteAllowed) {
      return true;
    } else {
      return router.createUrlTree(['/home/dashboard']);
    }
  }

  // Asynchronous check: Wait for menu data
  return adminService.menuData$.pipe(
    take(1),
    map((menuData) => {
      const isRouteAllowed = menuData.some((menuItem) => menuItem.url === requestedUrl);
      if (isRouteAllowed) {
        return true;
      } else {
        return router.createUrlTree(['/home/dashboard']);
      }
    }),
    catchError(() => {
      return of(router.createUrlTree(['/home/dashboard']));
    })
  );
};