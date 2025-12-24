import { HttpClient, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { BehaviorSubject, catchError, map, Observable, ReplaySubject, throwError } from 'rxjs';
import Swal from 'sweetalert2';
import { environment } from '../../environments/environments';

@Injectable({
  providedIn: 'root',
})
export class AdminService {
  username: any = sessionStorage.getItem('TLWA-username');
  hostURL = environment.hostURL;
  private menuDataSubject = new ReplaySubject<any[]>(1); // Use ReplaySubject
  menuData$ = this.menuDataSubject.asObservable();
  private isMenuLoading = false;
  private isMenuLoaded = false;

  constructor(private http: HttpClient, private router: Router) {
    if (sessionStorage.getItem('TLWA-token')) {
      this.initializeMenuData();
    }
  }
  initializeMenuData(): void {
    // Check for cached menu data
    const cachedMenu = sessionStorage.getItem('menuData');
    if (cachedMenu) {
      this.menuDataSubject.next(JSON.parse(cachedMenu));
      this.isMenuLoaded = true;
      return;
    }
    // Load from API if no cache
    this.loadMenuData();
  }
  // Force refresh menu data, bypassing cache
  refreshMenuData(): void {
    sessionStorage.removeItem('menuData'); // Clear cache
    this.isMenuLoaded = false; // Allow new API call
    this.loadMenuData();
  }
  loadMenuData(): void {
    if (this.isMenuLoading || this.isMenuLoaded) {
      return;
    }
    this.isMenuLoading = true;
    this.get_menu().subscribe(
      (result) => {
        const menuData = result.data || [];
        this.menuDataSubject.next(menuData);
        sessionStorage.setItem('menuData', JSON.stringify(menuData));
        this.isMenuLoaded = true;
        this.isMenuLoading = false;
      },
      (error) => {
        console.error('get_menu API error:', error);
        this.menuDataSubject.next([]);
        sessionStorage.setItem('menuData', JSON.stringify([]));
        this.isMenuLoaded = true;
        this.isMenuLoading = false;
        if (error.status === 401 || error.status === 403) {
          this.router.navigate(['/login']);
        }
      }
    );
  }
  getMenuData(): any[] {
    // ReplaySubject doesn't have getValue(), so use a fallback
    let data: any[] = [];
    this.menuData$.subscribe((menuData) => (data = menuData)).unsubscribe();
    return data;
  }
  post_method(url: any, data: any) {
    return this.http.post(this.hostURL + "/" + url, data, {
      headers: new HttpHeaders({
        Authorization: `Bearer ${sessionStorage.getItem('TLWA-token')}`,
      })
    }).pipe(
      map(result => {
        if (!result) {
          return 'Could not fetch data!';
        } else {
          return result;
        }
      }),
      catchError((error: any) => {
        if (error.status == 403) {
          sessionStorage.removeItem('TLWA-token');
          sessionStorage.removeItem('TLWA-username');
          sessionStorage.removeItem('foo');
          sessionStorage.removeItem('DSA-play');
          this.router.navigate(['/login']);
        } else if ([401, 404, 400, 302, 500].includes(error.status)) {
          const errorMessage = error?.error?.message || 'An error occurred while deleting the role.';
          Swal.fire('Error!', errorMessage, 'error');
        } else {
          return error;
        }
      })
    );
  }
  get_method(url: any, data: any) {
    return this.http.get(this.hostURL + '/' + url, {
      headers: new HttpHeaders({
        Authorization: `Bearer ${sessionStorage.getItem('TLWA-token')}`,
      }),
      params: data, // Pass data as query params for GET
    }).pipe(
      map((result) => {
        if (!result) {
          return 'Could not fetch data!';
        } else {
          return result;
        }
      }),
      catchError((error: any) => {
        if (error.status === 403) {
          sessionStorage.removeItem('TLWA-token');
          sessionStorage.removeItem('TLWA-username');
          sessionStorage.removeItem('foo');
          sessionStorage.removeItem('DSA-play');
          this.router.navigate(['/login']);
          return throwError(error);
        } else if ([401, 404, 400, 302, 500].includes(error.status)) {
          const errorMessage = error?.error?.message || 'An error occurred while fetching data.';
          Swal.fire('Error!', errorMessage, 'error');
          return throwError(error);
        } else {
          return throwError(error);
        }
      })
    );
  }

  login(data: any) {
    return this.http.post(this.hostURL + "/login", data);
  }
  change_pass(data: any) {
    return this.post_method('change', data);
  }
  logout() {
    return this.post_method('logout', { username: sessionStorage.getItem('TLWA-username') });
  }

  add_admin(data: any) {
    return this.post_method('add-admin', data);
  }
  update_admin(data: any) {
    return this.post_method('update-admin', data);
  }
  get_admin(date: any = null) {
    return this.post_method('get-admin', { username: sessionStorage.getItem('TLWA-username'), date: date });
  }
  del_admin(data: any) {
    return this.post_method('del-admin', data);
  }

  status_user(data: any) {
    return this.post_method('status-user', data);
  }

  get_total_data() {
    return this.post_method('get-total-data', { username: sessionStorage.getItem('TLWA-username') });
  }

  get_menu(): Observable<any> {
    const username = sessionStorage.getItem('TLWA-username');
    return this.post_method('get-menu', { username });
  }
  add_module(data: any) {
    return this.post_method('add-module', data);
  }
  get_module() {
    return this.post_method('get-module', { username: sessionStorage.getItem('TLWA-username') });
  }
  status_module(data: any) {
    return this.post_method('status-module', data);
  }
  get_module_id(data: any) {
    return this.post_method('get-module-id', data);
  }
  update_module(data: any) {
    return this.post_method('update-module', data);
  }
  del_module(id: any) {
    return this.post_method('del-module', { username: sessionStorage.getItem('TLWA-username'), id: id });
  }

  get_activity_mapping() {
    return this.post_method('get-activity-mapping', { username: sessionStorage.getItem('TLWA-username') });
  }
  add_activity_mapping(data: any) {
    return this.post_method('add-activity-mapping', {
      username: sessionStorage.getItem('TLWA-username'), module_name: data.module_name, url: data.url,
    });
  }
  status_activity_mapping(data: any) {
    return this.post_method('status-activity-mapping', data);
  }

  get_role() {
    return this.post_method('get-role', { username: sessionStorage.getItem('TLWA-username') });
  }
  add_role(data: any) {
    return this.post_method('add-role', data);
  }
  del_role(data: any) {
    return this.post_method('del-role', { username: sessionStorage.getItem('TLWA-username'), id: data });
  }
  status_role(data: any) {
    return this.post_method('status-role', data);
  }
  update_role(data: any) {
    return this.post_method('update-role', data);
  }
  get_role_not_assign() {
    return this.post_method('get-role-not-assign', { username: sessionStorage.getItem('TLWA-username') });
  }
  get_role_assign() {
    return this.post_method('get-role-assign', { username: sessionStorage.getItem('TLWA-username') });
  }
  assign_module(data: any) {
    return this.post_method('assign-module', data);
  }
  get_assign_module(data: any) {
    return this.post_method('get-assign-module', data);
  }
  update_assign_module(data: any) {
    return this.post_method('update-assign-module', data);
  }
  get_assign_moduleid(data: any) {
    return this.post_method('get-assign-module-id', data);
  }
  update_position(data: any) {
    return this.post_method('update-position', { data: data, username: sessionStorage.getItem('TLWA-username') });
  }
  add_payment_details(data: any) {
    return this.post_method('add-payment-details', data);
  }
  get_payment_details(type: any) {
    return this.post_method('get-payment-details', { username: sessionStorage.getItem('TLWA-username'), type: type });
  }
  status_payment_details(method: any) {
    return this.post_method('status-payment-details', method);
  }
  del_payment_details(data: any) {
    return this.post_method('del-payment-details', data);
  }
  update_payment_details_with_image(data: any) {
    return this.post_method('update-payment-details-with-image', data);
  }
  update_payment_details(data: any) {
    return this.post_method('update-payment-details', data);
  }
  update_payment_details_bank(data: any) {
    return this.post_method('update-bank-payment-details', data);
  }
  get_user_details(date: any) {
    return this.post_method('get-user-details', { username: sessionStorage.getItem('TLWA-username'), date: date });
  }
  status_user_details(method: any) {
    return this.post_method('status-user-details', method);
  }
  del_user_details(data: any) {
    return this.post_method('del-user-details', data);
  }
  update_user_password(data: any) {
    return this.post_method('update-user-password', data);
  }
  get_user_statement(data: any) {
    return this.post_method('get-user-statement', data);
  }
  get_wallet_statement(data: any) {
    return this.post_method('get-wallet-statement', data);
  }
  get_user_investment(data: any) {
    return this.post_method('get-user-investment', data);
  }
  get_user_roi(data: any) {
    return this.post_method('get-user-roi', data);
  }
  get_user_level(data: any) {
    return this.post_method('get-user-level', data);
  }
  get_user_matching(data: any) {
    return this.post_method('get-user-matching', data);
  }
  get_user_refferal(data: any) {
    return this.post_method('get-user-refferal', data);
  }


  get_deposit_request(data: any) {
    return this.post_method('get-deposit-request', data);
  }
  decline_deposit_request(data: any) {
    return this.post_method('decline-deposit-request', data);
  }
  approve_deposit_request(data: any) {
    return this.post_method('approve-deposit-request', data);
  }
  get_user_bank_details(data: any) {
    return this.post_method('get-bank-details', data);
  }
  approve_bank_details(data: any) {
    return this.post_method('approve-bank-details', data);
  }
  decline_bank_details(data: any) {
    return this.post_method('decline-bank-details', data);
  }

  get_withdrawal_request(data: any) {
    return this.post_method('get-withdrawal-request', data);
  }
  inprocess_withdrawal_request(data: any) {
    return this.post_method('add-inprocess-withdrawal-request', data);
  }
  rollback_withdrawal_request(data: any) {
    return this.post_method('add-rollback-withdrawal-request', data);
  }
  approve_withdrawal_request(data: any) {
    return this.post_method('approve-withdrawal-request', data);
  }
  decline_withdrawal_request(data: any) {
    return this.post_method('decline-withdrawal-request', data);
  }

  add_offer_details(data: any) {
    return this.post_method('add-offer-details', data);
  }
  get_offer_details() {
    return this.post_method('get-offer-details', { username: sessionStorage.getItem('TLWA-username') });
  }
  update_offer_details(data: any) {
    return this.post_method('update-offer-details', data);
  }
  del_offer_details(data: any) {
    return this.post_method('del-offer-details', data);
  }
  status_offer_details(data: any) {
    return this.post_method('status-offer-details', data);
  }

  add_reffer(data: any) {
    return this.post_method('add-reffer', data);
  }
  get_reffer() {
    return this.post_method('get-reffer', { username: sessionStorage.getItem('TLWA-username') });
  }
  update_reffer(data: any) {
    return this.post_method('update-reffer', data);
  }
  del_reffer(data: any) {
    return this.post_method('del-reffer', data);
  }
  status_reffer(data: any) {
    return this.post_method('status-reffer', data);
  }

  get_current_time() {
    return this.post_method('get-current-time', { username: sessionStorage.getItem('TLWA-username') });
  }
  add_user_details(data: any) {
    return this.post_method('add-user-deatils', data);
  }
  status_order_schedule(data: any) {
    return this.post_method('status-order-schedule', data);
  }


  add_plan_details(data: any) {
    return this.post_method('add-plan', data);
  }
  get_plan_details() {
    return this.post_method('get-plan-details', { username: sessionStorage.getItem('TLWA-username') });
  }
  update_plan_details(data: any) {
    return this.post_method('update-plan-details', data);
  }
  del_plan(data: any) {
    return this.post_method('del-plan', data);
  }


  add_level_details(data: any) {
    return this.post_method('add-level-details', data);
  }
  get_level_details() {
    return this.post_method('get-level-details', { username: sessionStorage.getItem('TLWA-username') });
  }
  update_level_details(data: any) {
    return this.post_method('update-level-details', data);
  }
  del_level(data: any) {
    return this.post_method('del-level-details', data);
  }


  add_investment_plan(data: any) {
    return this.post_method('add-investment-plan', data);
  }
  get_investment_plan(date: any) {
    return this.post_method('get-investment-plan', { username: sessionStorage.getItem('TLWA-username'), date });
  }
  status_investment_plan(data: any) {
    return this.post_method('status-investment-plan', data);
  }
  update_investment_plan(data: any) {
    return this.post_method('update-investment-plan', data);
  }
  del_investment_plan(data: any) {
    return this.post_method('del-investment-plan', data);
  }

  add_wagering(data: any) {
    return this.post_method('add-wagering', data);
  }
  get_wagering() {
    return this.post_method('get-wagering', { username: sessionStorage.getItem('TLWA-username') });
  }
  del_wagering(data: any) {
    return this.post_method('del-wagering', data);
  }
  status_wagering(data: any) {
    return this.post_method('status-wagering', data);
  }
  update_wagering(data: any) {
    return this.post_method('update-wagering', data);
  }


  search_data(data: any) {
    return this.post_method('search-data', data);
  }

  add_sports_route(data: any) {
    return this.post_method('add-sports-route', data);
  }
  get_sports_route() {
    return this.post_method('get-sports-route', { username: sessionStorage.getItem('TLWA-username') });
  }
  del_sports_route(data: any) {
    return this.post_method('del-sports-route', data);
  }
  status_sports_route(data: any) {
    return this.post_method('status-sports-route', data);
  }
  update_sports_route(data: any) {
    return this.post_method('update-sports-route', data);
  }

  get_logs(data: any) {
    return this.post_method('get-user-logs', data);
  }
  get_products() {
    return this.post_method('get-products', { username: sessionStorage.getItem('TLWA-username') });
  }
  add_products(data: any) {
    return this.post_method('add-products', data);
  }
  updateProduct(data: any) {
    return this.post_method('update-products', data);
  }
  deleteProduct(id: number) {
    return this.post_method('del-products', { username: sessionStorage.getItem('TLWA-username'), id: id });
  }

  add_service(data: any) {
    return this.post_method('add-service', data);
  }
  get_service() {
    return this.post_method('get-service', { username: sessionStorage.getItem('TLWA-username') });
  }
  del_service(data: any) {
    return this.post_method('del-service', data);
  }
  status_service(data: any) {
    return this.post_method('status-service', data);
  }
  update_service(data: any) {
    return this.post_method('update-service', data);
  }

  get_orders() {
    return this.post_method('get-orders', { username: sessionStorage.getItem('TLWA-username') });
  }
  status_order(data: any) {
    return this.post_method('update-order-status', data);
  }

  get_ServiceRequests(): Observable<any> {
    return this.post_method(`get-service-requests`, { username: sessionStorage.getItem('TLWA-username') });
  }
  update_ServiceRequestStatus(data: any): Observable<any> {
    return this.post_method(`update-service-request-status`, data);
  }

  get_CallRequests(): Observable<any> {
    return this.post_method(`get-call-requests`,{username: sessionStorage.getItem('TLWA-username')});
  }

  update_CallRequestStatus(data:any): Observable<any> {
    return this.post_method(`update-call-request-status`, data);
  }

  get_Dashboard(period: string = 'month'): Observable<any> {
    return this.post_method(`get-dashboard?period=${period}`, { username: sessionStorage.getItem('TLWA-username') });
  }

  update_product_location(data:any): Observable<any> {
    return this.post_method(`update-product-location`, data);
  }
}
