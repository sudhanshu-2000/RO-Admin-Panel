import { Component } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { AdminService } from '../../service/admin.service';
import { Router } from '@angular/router';
import { CommonModule, Location } from '@angular/common';
import Swal from 'sweetalert2';
import { MatFormFieldModule } from '@angular/material/form-field';

@Component({
  selector: 'app-user-details',
  imports: [CommonModule, ReactiveFormsModule, FormsModule, MatFormFieldModule],
  templateUrl: './user-details.component.html',
  styleUrl: './user-details.component.scss'
})
export class UserDetailsComponent {
  user: any = [];
  view: any = [];
  startDate: string = '';
  endDate: string = '';
  today: string = "";
  hide = true;
  add_form!: FormGroup;
  update_form!: FormGroup;
  change_form!: FormGroup;
  submitted = false;
  user_email = "";
  checkpassword = true;
  loading = false;
  statement: any = [];
  constructor(
    private service: AdminService,
    private fb: FormBuilder,
    private router: Router,
    private _location: Location
  ) {
    this.add_form = this.fb.group({
      name: ['', Validators.required],
      email: [''],
      phone: [''],
    });
    this.update_form = this.fb.group({
      name: ['', Validators.required],
      email: [''],
      phone: [''],
      id: [''],
    });
    this.change_form = this.fb.group({
      password: ['', Validators.required],
      confirm_password: ['', Validators.required],
      id: [''],
    });
    this.change_form.valueChanges.subscribe(() => {
      const { password, confirm_password } = this.change_form.value;
      this.checkpassword = password === confirm_password;
    });
    const now = new Date();
    this.today = now.toISOString().split('T')[0];
  }

  ngOnInit(): void {
    this.get_data(null);
  }
  del(id: string, wid: any) {
    Swal.fire({
      title: 'Are you sure?',
      text: 'You want to Delete this details !',
      icon: 'warning',
      iconColor: '#0209aa',
      background: '#000',
      color: '#fff',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Yes, delete it!',
    }).then((result) => {
      if (result.isConfirmed) {
        this.service
          .del_user_details({
            id: id,
            wid: wid,
            username: sessionStorage.getItem('TLWA-username'),
          })
          .subscribe((result) => {
            const arr: any = result;
            if (arr.status == true) {
              Swal.fire({
                title: 'Deleted!',
                text: arr.massage,
                icon: 'success',
                iconColor: '#0209aa',
                background: '#000',
                color: '#fff',
                timer: 1500,
              });
              this.router
                .navigateByUrl('/refresh', { skipLocationChange: true })
                .then(() => {
                  this.router.navigate([decodeURI(this._location.path())]);
                });
            }
          });
      }
    });
  }
  status(id: string, status: string) {
    if (status === 'N') {
      Swal.fire({
        title: 'Are you sure?',
        text: 'You want to Inactive this Account!',
        icon: 'warning',
        iconColor: '#0209aa',
        background: '#000',
        color: '#fff',
        showCancelButton: true,
        confirmButtonColor: '#3085d6',
        cancelButtonColor: '#d33',
        confirmButtonText: 'Yes, Inactivate it!',
      }).then((result) => {
        if (result.isConfirmed) {
          this.service
            .status_user_details({
              id: id,
              status: status,
              username: sessionStorage.getItem('TLWA-username'),
            })
            .subscribe((result) => {
              const arr: any = result;
              if (arr.status == true) {
                Swal.fire({
                  title: 'Inactivate!',
                  text: arr.massage,
                  icon: 'success',
                  iconColor: '#0209aa',
                  background: '#000',
                  color: '#fff',
                  timer: 1500,
                });
                this.router
                  .navigateByUrl('/refresh', { skipLocationChange: true })
                  .then(() => {
                    this.router.navigate([decodeURI(this._location.path())]);
                  });
              }
            });
        }
      });
    } else {
      Swal.fire({
        title: 'Are you sure?',
        text: 'You want to Activated this Account!',
        icon: 'warning',
        iconColor: '#0209aa',
        background: '#000',
        color: '#fff',
        showCancelButton: true,
        confirmButtonColor: '#3085d6',
        cancelButtonColor: '#d33',
        confirmButtonText: 'Yes, Activate it!',
      }).then((result) => {
        if (result.isConfirmed) {
          this.service
            .status_user_details({
              id: id,
              status: status,
              username: sessionStorage.getItem('TLWA-username'),
            })
            .subscribe((result) => {
              const arr: any = result;
              if (arr.status == true) {
                Swal.fire({
                  title: 'Activated!',
                  text: arr.massage,
                  icon: 'success',
                  iconColor: '#0209aa',
                  background: '#000',
                  color: '#fff',
                  timer: 1500,
                });
                this.router
                  .navigateByUrl('/refresh', { skipLocationChange: true })
                  .then(() => {
                    this.router.navigate([decodeURI(this._location.path())]);
                  });
              }
            });
        }
      });
    }
  }
  filterText: string = '';
  filteredData(): any {
    if (!this.filterText) {
      return this.user.data;
    }
    return this.user.data.filter((item: any) => {
      return Object.keys(item).some(key => {
        const value = item[key];
        return value !== null && value !== undefined &&
          value.toString().toLowerCase().includes(this.filterText.toLowerCase());
      });
    });
  }
  get_data(date: any) {
    this.service.get_user_details(date).subscribe((result) => {
      this.user = result;
    });
  }
  fatch(a: any) {
    var obj = this.user.data.filter((v: any) => v.id == a);
    this.update_form.patchValue({
      email: obj[0].email,
      name: obj[0].name,
      phone: obj[0].phone,
      id: obj[0].id,
    });
    this.view = obj;
  }
  restrictNumeric(e: any) {
    let input;
    if (e.metaKey || e.ctrlKey) {
      return true;
    }
    if (e.which === 32) {
      return false;
    }
    if (e.which === 0) {
      return true;
    }
    if (e.which < 33) {
      return true;
    }
    input = String.fromCharCode(e.which);
    return !!/[\d\s]/.test(input);
  }
  onSubmit() {
    this.submitted = true;
    if (this.add_form.invalid) {
      return;
    } else {
      this.service
        .add_user_details({
          username: sessionStorage.getItem('TLWA-username'),
          name: this.add_form.value.name,
          email: this.add_form.value.email,
          phone: this.add_form.value.phone,
        })
        .subscribe((result) => {
          let arr: any = result;
          if (arr.status == true) {
            this.router
              .navigateByUrl('/refresh', { skipLocationChange: true })
              .then(() => {
                this.router.navigate([decodeURI(this._location.path())]);
              });
            Swal.fire('Created!', arr.message, 'success');
          }
        }, err => {
          Swal.fire('Error!', err.error.message, 'error');
        });
    }
  }
  onSubmit2() {
    this.submitted = true;
    if (this.update_form.invalid) {
      return;
    } else {
      this.service
        .add_user_details({
          username: sessionStorage.getItem('TLWA-username'),
          name: this.update_form.value.name,
          email: this.update_form.value.email,
          phone: this.update_form.value.phone,
          id: this.update_form.value.id,
        })
        .subscribe((result) => {
          let arr: any = result;
          if (arr.status == true) {
            this.router
              .navigateByUrl('/refresh', { skipLocationChange: true })
              .then(() => {
                this.router.navigate([decodeURI(this._location.path())]);
              });
            Swal.fire('Created!', arr.message, 'success');
          }
        }, err => {
          Swal.fire('Error!', err.error.message, 'error');
        });
    }
  }
  get_email(a: any) {
    this.user_email = a;
  }
  change_submit() {
    this.submitted = true;
    if (this.change_form.invalid || !this.checkpassword) {
      return;
    }
    this.service.update_user_password({
      username: sessionStorage.getItem('TLWA-username'),
      password: this.change_form.value.password,
      id: this.user_email,
    }).subscribe((result: any) => {
      if (result.status) {
        Swal.fire({
          title: 'Password Updated',
          text: 'User password has been successfully updated.',
          icon: 'success',
          timer: 1500,
          timerProgressBar: true,
        });
      }
    },
      (err) => {
        Swal.fire('Error!', err.error.message, 'error');
      }
    );
  }
  get_user_statement(data: any) {
    this.statement = [];
    this.user_email = data;
    this.loading = true;
    this.service.get_user_statement({ id: data, username: sessionStorage.getItem('TLWA-username'), limit: 10 }).subscribe((result: any) => {
      const arr: any = result;
      if (arr.status) {
        this.statement = arr.data.slice(-10).reverse();
        this.loading = false;
      }
    })
  }
  get_wallet_statement(data: any) {
    this.statement = [];
    this.user_email = data;
    this.loading = true;
    this.service.get_wallet_statement({ id: data, username: sessionStorage.getItem('TLWA-username'), limit: 10 }).subscribe((result: any) => {
      const arr: any = result;
      if (arr.status) {
        this.statement = arr.data.slice(-10).reverse();
        this.loading = false;
      }
    })
  }
  get_user_investment(data: any) {
    this.statement = [];
    this.user_email = data;
    this.loading = true;
    this.service.get_user_investment({ id: data, username: sessionStorage.getItem('TLWA-username'), limit: 10 }).subscribe((result: any) => {
      const arr: any = result;
      if (arr.status) {
        this.statement = arr.data.slice(-10).reverse();
        this.loading = false;
      }
    })
  }
  get_matching_income(data: any) {
    this.statement = [];
    this.user_email = data;
    this.loading = true;
    this.service.get_user_matching({ id: data, username: sessionStorage.getItem('TLWA-username'), limit: 10 }).subscribe((result: any) => {
      const arr: any = result;
      if (arr.status) {
        this.statement = arr.data.slice(-10).reverse();
        this.loading = false;
      }
    })
  }
  get_referral_income(data: any) {
    this.statement = [];
    this.user_email = data;
    this.loading = true;
    this.service.get_user_refferal({ id: data, username: sessionStorage.getItem('TLWA-username'), limit: 10 }).subscribe((result: any) => {
      const arr: any = result;
      if (arr.status) {
        this.statement = arr.data.slice(-10).reverse();
        this.loading = false;
      }
    })
  }
  get_level_income(data: any) {
    this.statement = [];
    this.user_email = data;
    this.loading = true;
    this.service.get_user_level({ id: data, username: sessionStorage.getItem('TLWA-username'), limit: 10 }).subscribe((result: any) => {
      const arr: any = result;
      if (arr.status) {
        this.statement = arr.data.slice(-10).reverse();
        this.loading = false;
      }
    })
  }
  get_roi_income(data: any) {
    this.statement = [];
    this.user_email = data;
    this.loading = true;
    this.service.get_user_roi({ id: data, username: sessionStorage.getItem('TLWA-username'), limit: 10 }).subscribe((result: any) => {
      const arr: any = result;
      if (arr.status) {
        this.statement = arr.data.slice(-10).reverse();
        this.loading = false;
      }
    })
  }
  change_event(event: any) {
    if (this.startDate && this.endDate) {
      console.log(this.startDate, this.endDate);
      this.get_data({ startDate: this.startDate, endDate: this.endDate });
    }
  }
}
