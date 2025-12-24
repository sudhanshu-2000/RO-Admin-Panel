import { ChangeDetectorRef, Component, HostListener, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ThemePalette } from '@angular/material/core';
import { Subscription } from 'rxjs';
import { AdminService } from '../service/admin.service';
import { Router } from '@angular/router';
import { Location } from '@angular/common';
import { CdkDragDrop, moveItemInArray, CdkDrag, CdkDropList } from '@angular/cdk/drag-drop';
import Swal from 'sweetalert2';
import { SharedModule } from '../shared.module';
import { MatMenuModule } from '@angular/material/menu';

@Component({
  selector: 'app-home',
  imports: [SharedModule, MatMenuModule],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss'
})
export class HomeComponent {
  @ViewChild('closechange') closechange: any;
  public screenWidth: any;
  public screenHeight: any;
  check: any = true;
  color: ThemePalette = 'accent';
  checked = false;
  play_button: any;
  ischeck: any;
  arr: any = [];
  private menuSubscription: Subscription | undefined;
  form_change!: FormGroup;
  hide = true;
  hide2 = true;
  step = 0;
  username: any = '';
  lastlogin: any;
  isMobile: boolean = false;
  isLoading: boolean = false;
  constructor(
    private service: AdminService,
    private router: Router,
    private fb: FormBuilder,
    private _location: Location,
    private cdr: ChangeDetectorRef
  ) {
    this.form_change = this.fb.group({
      password: ['', [Validators.required]],
      new_password: ['', [Validators.required]],
    });
  }
  ngOnInit(): void {
    this.username = sessionStorage.getItem('TLWA-username');
    this.lastlogin = sessionStorage.getItem('TLWA-lastlogin');
    this.arr = this.service.getMenuData();
    // Subscribe to menuData$ for updates
    this.menuSubscription = this.service.menuData$.subscribe(
      (menuData) => {
        this.arr = menuData;
        this.cdr.detectChanges(); // Trigger change detection
      },
      (error) => {
        this.arr = [];
        this.cdr.detectChanges();
      }
    );
    if (!sessionStorage.getItem('foo')) {
      sessionStorage.setItem('foo', 'no reload');
      window.location.reload();
    }
    this.screenWidth = window.innerWidth;
    if (this.screenWidth < 800) {
      this.check = false;
    } else {
      this.check = true;
    }
    this.isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
  }
  @HostListener('window:resize', ['$event'])
  onResize(event: any) {
    this.screenWidth = window.innerWidth;
    if (this.screenWidth < 800) {
      this.check = false;
    } else {
      this.check = true;
    }
  }
  drop(event: CdkDragDrop<unknown>) {
    moveItemInArray(this.arr.data, event.previousIndex, event.currentIndex);
    this.service.update_position(this.arr.data).subscribe(result => {
      let arr: any = result;
      if (arr.status == true) {
        this.router
          .navigateByUrl('/refresh', { skipLocationChange: true })
          .then(() => {
            this.router.navigate([decodeURI(this._location.path())]);
          });
      }
    }, err => {

    })
  }
  ngOnDestroy(): void {
    // Unsubscribe to prevent memory leaks
    if (this.menuSubscription) {
      this.menuSubscription.unsubscribe();
    }
  }
  sortPredicate(index: number, item: CdkDrag<number>) {
    return (index + 1) % 2 === item.data % 2;
  }
  setStep(index: number) {
    this.step = index;
  }
  nextStep() {
    this.step++;
  }
  prevStep() {
    this.step--;
  }
  get change_password_(): any {
    return this.form_change.controls['password'];
  }
  get change_new_password(): any {
    return this.form_change.controls['new_password'];
  }
  submit_change(data: any) {
    if (this.form_change.valid) {
      this.service
        .change_pass({
          username: this.username,
          password: data.password,
          new_password: data.new_password,
        })
        .subscribe((result) => {
          this.arr = result;
          if (this.arr.status == true) {
            this.closechange.nativeElement.click();
            this.form_change.reset();
            Swal.fire({
              icon: 'success',
              iconColor: '#0209aa',
              title: this.arr.message,
              showConfirmButton: false,
              timer: 1500,
              background: '#000',
              color: '#fff',
            });
            setInterval(() => {
              window.location.reload();
            }, 1000);
          } else {
            Swal.fire({
              icon: 'error',
              iconColor: '#0209aa',
              title: this.arr.message,
              showConfirmButton: false,
              timer: 1500,
              background: '#000',
              color: '#fff',
            });
          }
        });
    }
  }
  logout() {
    this.service.logout().subscribe((result) => {
      let arr: any = result;
      if (arr.status == true) {
        sessionStorage.removeItem('TLWA-token');
        sessionStorage.removeItem('TLWA-username');
        sessionStorage.removeItem('foo');
        sessionStorage.removeItem('DSA-play');
        this.router.navigate(['/login']);
      }
    });
  }
  query: string = '';
  close = false;
  results: any = [];
  onSearch() {
    const term = this.query.trim();
    if (term.length > 1) {
      this.service.search_data({ search: term, username: this.username }).subscribe({
        next: (res) => {
          this.results = res;
        },
        error: (err) => {
          this.results = [];
        }
      });
    } else {
      this.results = [];
    }
  }
  closebtn() {
    this.query = '';
    this.results = [];
    if (this.close) {
      this.close = false;
    } else {
      this.close = true;
    }
  }
  gotopage(data: any) {
    this.close = false;
    if (data.table_name == "user_details") {
      this.router.navigate(['/home/user-details'], {
        state: data
      });
    } else if (data.table_name == "statement") {
      this.router.navigate(['/home/ac-statement'], {
        state: data
      });
    } else if (data.table_name == "buy_plan") {
      this.router.navigate(['/home/user-investment'], {
        state: data
      });
    } else if (data.table_name == "game_statement") {
      this.router.navigate(['/home/wallet-statement'], {
        state: data
      });
    } else if (data.table_name == "user_matching_income") {
      this.router.navigate(['/home/matching-income'], {
        state: data
      });
    } else if (data.table_name == "user_reffer") {
      this.router.navigate(['/home/referral-income'], {
        state: data
      });
    } else if (data.table_name == "level_income") {
      this.router.navigate(['/home/level-income'], {
        state: data
      });
    } else if (data.table_name == "return_investment") {
      this.router.navigate(['/home/roi-income'], {
        state: data
      });
    } else if (data.table_name == "deposit" && data.payment_type == 'Withdrawal') {
      this.router.navigate(['/home/withdrawal'], {
        state: data
      });
    } else if (data.table_name == "deposit" && data.payment_type == 'Deposit') {
      this.router.navigate(['/home/deposit'], {
        state: data
      });
    }
  }
}
