import { Routes } from '@angular/router';
import { LoginComponent } from './login/login.component';
import { HomeComponent } from './home/home.component';
import { AdminGuard } from "./Gaurd/admin.guard";
import { ActivityMappingComponent } from './home/activity-mapping/activity-mapping.component';
import { DashboardComponent } from './home/dashboard/dashboard.component';
import { DepositComponent } from './home/deposit/deposit.component';
import { InvestmentPlanComponent } from './home/investment-plan/investment-plan.component';
import { LevelPriceComponent } from './home/level-price/level-price.component';
import { LogsComponent } from './home/logs/logs.component';
import { ModuleComponent } from './home/module/module.component';
import { PaymentDetailsComponent } from './home/payment-details/payment-details.component';
import { RefferBonusComponent } from './home/reffer-bonus/reffer-bonus.component';
import { SportsManageComponent } from './home/sports-manage/sports-manage.component';
import { SubAdminComponent } from './home/sub-admin/sub-admin.component';
import { UserBankDetailsComponent } from './home/user-bank-details/user-bank-details.component';
import { UserDetailsComponent } from './home/user-details/user-details.component';
import { WageringComponent } from './home/wagering/wagering.component';
import { PnfComponent } from './pnf/pnf.component';
import { RefreshComponent } from './refresh/refresh.component';
import { MenuGuard } from './Gaurd/menu.guard';
import { RoleComponent } from './home/role/role.component';
import { ProductComponent } from './home/product/product.component';
import { ServicePageComponent } from './home/service-page/service-page.component';
import { OrderComponent } from './home/order/order.component';
import { ServiceRequestComponent } from './home/service-request/service-request.component';
import { CallRequestComponent } from './home/call-request/call-request.component';

export const routes: Routes = [
    { path: '', redirectTo: 'home', pathMatch: 'full' },
    { path: 'login', component: LoginComponent },
    {
      path: 'home',
      component: HomeComponent,
      canActivate: [AdminGuard],
      children: [
        { path: '', component: DashboardComponent, canActivate: [MenuGuard] },
        { path: 'role', component: RoleComponent, canActivate: [MenuGuard] },
        { path: 'dashboard', component: DashboardComponent, canActivate: [MenuGuard] },
        { path: 'module', component: ModuleComponent, canActivate: [MenuGuard] },
        { path: 'deposit', component: DepositComponent, canActivate: [MenuGuard] },
        { path: 'product', component: ProductComponent, canActivate: [MenuGuard] },
        { path: 'activity-mapping', component: ActivityMappingComponent, canActivate: [MenuGuard] },
        { path: 'payment-details', component: PaymentDetailsComponent, canActivate: [MenuGuard] },
        { path: 'logs', component: LogsComponent, canActivate: [MenuGuard] },
        { path: 'user-details', component: UserDetailsComponent, canActivate: [MenuGuard] },
        { path: 'user-bank', component: UserBankDetailsComponent, canActivate: [MenuGuard] },
        { path: 'sub-admin', component: SubAdminComponent, canActivate: [MenuGuard] },
        { path: 'level-price', component: LevelPriceComponent, canActivate: [MenuGuard] },
        { path: 'investment-plan', component: InvestmentPlanComponent, canActivate: [MenuGuard] },
        { path: 'wagering', component: WageringComponent, canActivate: [MenuGuard] },
        { path: 'reffer-bonus', component: RefferBonusComponent, canActivate: [MenuGuard] },
        { path: 'sports', component: SportsManageComponent, canActivate: [MenuGuard] },
        { path: 'service', component:ServicePageComponent, canActivate: [MenuGuard] },
        { path: 'order', component:OrderComponent, canActivate: [MenuGuard] },
        { path: 'service-request', component:ServiceRequestComponent, canActivate: [MenuGuard] },
        { path: 'call-request', component:CallRequestComponent, canActivate: [MenuGuard] },
      ],
    },
    { path: 'refresh', component: RefreshComponent },
    { path: '**', component: PnfComponent },
  ];
