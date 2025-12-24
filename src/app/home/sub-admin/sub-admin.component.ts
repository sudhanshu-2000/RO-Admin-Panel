import { Component, OnInit, ViewChild } from '@angular/core';
import { CommonModule, Location } from '@angular/common';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import Swal from 'sweetalert2';
import { AdminService } from '../../service/admin.service';

@Component({
  selector: 'app-sub-admin',
  imports: [CommonModule,ReactiveFormsModule,FormsModule],
  templateUrl: './sub-admin.component.html',
  styleUrl: './sub-admin.component.scss'
})
export class SubAdminComponent {
 @ViewChild('open') open!: any;
  arr: any = [];
  arr_sub_catagory: any = [];
  add_form!: FormGroup;
  update_form!: FormGroup;
  submitted = false;
  role: any;
  r = false;
  a: any;
  startDate: string = '';
  endDate: string = '';
  today: string = "";
  isLoading: boolean = false;
  constructor(
    private service: AdminService,
    private fB: FormBuilder,
    private router: Router,
    private _location: Location
  ) { }

  ngOnInit(): void {
    this.get_admin();
    this.service.get_role_assign().subscribe((result) => {
      let arr: any = result;
      this.role = arr.data;
    });
    this.add_form = this.fB.group({
      name: ['', Validators.required],
      username: ['', Validators.required],
      password: ['', Validators.required],
      cpassword: ['', Validators.required],
      role: ['', Validators.required],
    });
    this.update_form = this.fB.group({
      name: ['', Validators.required],
      username: ['', Validators.required],
      role: ['', Validators.required],
      id: ['', Validators.required],
    });
    const now = new Date();
    this.today = now.toISOString().split('T')[0];
  }
  ff() {
    this.add_form.patchValue({
      username: '',
      password: '',
    });
  }
  obj: any;
  rolename: any;
  fatch(a: any) {
    this.obj = this.arr.data.filter((v: any) => v.id == a);
    this.rolename = this.role.find(
      (as: any) => as.display_name == this.obj[0].role
    );
    this.update_form.patchValue({
      name: this.obj[0].name,
      username: this.obj[0].username,
      role: this.rolename.id,
      id: this.obj[0].id,
    });
  }
  f(a: any) {
    this.a = a;
  }
  myFunction(e: any) {
    this.r = false;
  }
  onSubmit() {
    this.submitted = true;
    if (this.add_form.invalid) {
      return;
    } else {
      if (this.add_form.value.password != this.add_form.value.cpassword) {
        this.r = true;
      } else {
        this.isLoading = true;
        this.service
          .add_admin({
            username: sessionStorage.getItem('TLWA-username'),
            nusername: this.add_form.value.username,
            password: this.add_form.value.password,
            role: this.add_form.value.role,
            name: this.add_form.value.name,
          })
          .subscribe((result) => {
            this.isLoading = false;
            let arr: any = result;
            if (arr.status == true) {
              this.router
                .navigateByUrl('/refresh', { skipLocationChange: true })
                .then(() => {
                  this.router.navigate([decodeURI(this._location.path())]);
                });
              Swal.fire('Created!', arr.massage, 'success');
            }
          });
      }
    }
  }
  update_Submit() {
    this.submitted = true;
    if (this.update_form.invalid) {
      return;
    } else {
      this.isLoading = true;
      this.service
        .update_admin({
          nusername: this.update_form.value.username,
          role: this.update_form.value.role,
          name: this.update_form.value.name,
          id: this.update_form.value.id,
          username: sessionStorage.getItem('TLWA-username'),
        })
        .subscribe(
          (result) => {
            this.isLoading = false;
            let arr: any = result;
            if (arr.status == true) {
              this.router
                .navigateByUrl('/refresh', { skipLocationChange: true })
                .then(() => {
                  this.router.navigate([decodeURI(this._location.path())]);
                });
              Swal.fire('Updated!', arr.massage, 'success');
            }
          },
          (err) => {
            Swal.fire('Error Found!', err.error.massage, 'error');
          }
        );
    }
  }
  filterText: string = '';
  filteredData(): any {
    if (!this.filterText) {
      return this.arr.data;
    }
    return this.arr.data.filter((item: any) => {
      return Object.keys(item).some(key => {
        return item[key].toString().toLowerCase().includes(this.filterText.toLowerCase());
      });
    });
  }
  del(id: any) {
    Swal.fire({
      title: 'Are you sure?',
      text: "You won't be able to revert this!",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Yes, delete it!',
    }).then((result) => {
      if (result.isConfirmed) {
        this.isLoading = true;
        this.service
          .del_admin({ username: sessionStorage.getItem('TLWA-username'), id: id })
          .subscribe((result) => {
            this.isLoading = false;
            let arr: any = result;
            if (arr.status == true) {
              Swal.fire('Deleted!', arr.massage, 'success');
              window.location.reload();
            }
          });
      }
    });
  }
  status(id: any, status: any) {
    Swal.fire({
      title: 'Are you sure?',
      text: "You won't be able to revert this!",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Yes, Update it!',
    }).then((result) => {
      if (result.isConfirmed) {
        this.isLoading = true;
        this.service
          .status_user({
            username: sessionStorage.getItem('TLWA-username'),
            id: id,
            status: status,
          })
          .subscribe((result) => {
            this.isLoading = false;
            let arr: any = result;
            if (arr == true) {
              Swal.fire(
                'Status!',
                'Your User Status has been Changed SuccessFully',
                'success'
              );
              window.location.reload();
            }
          });
      }
    });
  }
  get_admin(date:any = null){
    this.isLoading = true;
    this.service.get_admin(date).subscribe(
      (result) => {
        this.arr = result;
        this.isLoading = false;
      }
    );
  }
  change_event(event: any) {
    if (this.startDate && this.endDate) {
      console.log(this.startDate, this.endDate);
      this.get_admin({ startDate: this.startDate, endDate: this.endDate });
    }
  }
}
