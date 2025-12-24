import { Component, OnInit } from '@angular/core';
import { Location } from '@angular/common';
import {
  UntypedFormBuilder,
  UntypedFormGroup,
  Validators,
} from '@angular/forms';
import { Router } from '@angular/router';
import Swal from 'sweetalert2';
import { AdminService } from '../service/admin.service';
import { SharedModule } from '../shared.module';

@Component({
  selector: 'app-login',
  imports: [SharedModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss'
})
export class LoginComponent {
  adminlogin!: UntypedFormGroup;
  submitted = false;
  arr_blank: any = [];
  constructor(
    private formBuilder: UntypedFormBuilder,
    private service: AdminService,
    private router: Router,
    private _location: Location
  ) { }

  ngOnInit(): void {
    this.adminlogin = this.formBuilder.group({
      username: ['', Validators.required],
      password: ['', Validators.required],
      rememberMe: [false]
    });
  }

  login(data: any) {
    this.submitted = true;
    if (this.adminlogin.invalid) {
      return;
    } else {
      this.service.login(data).subscribe(
        (result) => {
          this.arr_blank = result;
          if (this.arr_blank.status === true) {
            sessionStorage.setItem('TLWA-token', this.arr_blank.token);
            sessionStorage.setItem('TLWA-username', this.arr_blank.username);
            sessionStorage.setItem('TLWA-lastlogin', this.arr_blank.lastlogin);
            this.service.initializeMenuData();
            this.service.menuData$.subscribe((menuData) => {
              this.router.navigate(['/home']);
            });
          }
        }, (err) => {
          Swal.fire({
            title: err.error.text || 'Error',
            iconColor: '#fff',
            icon: 'error',
            text: 'Invalid Login Details',
            showConfirmButton: false,
            timer: 2500,
            background: 'black',
            color: '#fff',
          });
        }
      );
    }
  }
}
