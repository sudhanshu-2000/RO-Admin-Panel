import { Component, OnInit } from '@angular/core';
import { UntypedFormBuilder, UntypedFormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import Swal from 'sweetalert2';
import { SharedModule } from '../../shared.module';
import { AdminService } from '../../service/admin.service';

@Component({
  selector: 'app-module',
  imports: [SharedModule],
  templateUrl: './module.component.html',
  styleUrl: './module.component.scss'
})
export class ModuleComponent {
  update_cat_from!: UntypedFormGroup;
  update_module_from!: UntypedFormGroup;
  new: any = [];
  submitted = false;
  username = sessionStorage.getItem('TLWA-username')
  isLoading: boolean = false;
  constructor(private service: AdminService, private formBuilder: UntypedFormBuilder, private router: Router) { }
  arr: any = [];
  ngOnInit(): void {
  this.get_module();
    this.update_cat_from = this.formBuilder.group({
      module_name: ['', Validators.required],
      url: ['', Validators.required],
    })
    this.update_module_from = this.formBuilder.group({
      id: ['', Validators.required],
      module_name: ['', Validators.required],
      url: ['', Validators.required],
      username: ['', Validators.required]
    })
  }
  get_module(){
    this.isLoading = true;
    this.service.get_module().subscribe({
      next: (result) => {
        this.arr = result;
        this.isLoading = false;
      }, error: (err) => {
        this.isLoading = false;
      }
    });
  }
  status_catagory(id: any, data: any) {
    this.isLoading = true;
    this.service.status_module({ id: id, status: data, username: sessionStorage.getItem('TLWA-username') }).subscribe({
      next: (result) => {
        this.isLoading = false;
        if (result == true) {
          this.get_module();
        }
      }, error: (err) => {
        this.isLoading = false;
      }
    });
  }
  del(data: any) {
    Swal.fire({
      title: 'Are you sure?',
      text: "You won't be able to revert this!",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Yes, delete it!'
    }).then((result) => {
      if (result.isConfirmed) {
        this.isLoading = true;
        this.service.del_module(data).subscribe({
          next: (result) => {
            this.isLoading = false;
            if (result == true) {
              Swal.fire('Deleted!', 'Your file has been deleted.', 'success')
              this.get_module();
            }
          }, error: (err) => {
            this.isLoading = false;
          }
        });
      }
    })
  }
  newarr(data: any) {
    this.isLoading = true;
    this.service.get_module_id({ id: data, username: sessionStorage.getItem('TLWA-username') }).subscribe({
      next: (result) => {
        this.isLoading = false;
        this.new = result;
      }, error: (err) => {
        this.isLoading = false;
      }
    });
  }
  updatecatfrom() {
    this.submitted = true;
    if (this.update_cat_from.invalid) {
      return
    } else {
      this.isLoading = true;
      this.service.add_module({ username: sessionStorage.getItem('TLWA-username'), module_name: this.update_cat_from.value.module_name, url: this.update_cat_from.value.url }).subscribe({
        next: (result) => {
          this.isLoading = false;
          if (result == true) {
            this.get_module();
          }
        }, error: (err) => {
          this.isLoading = false;
        }
      });
    }
  }
  updateform(data: any) {
    this.submitted = true;
    if (this.update_module_from.invalid) {
      return
    } else {
      this.isLoading = true;
      this.service.update_module(data).subscribe({
        next: (result) => {
          this.isLoading = false;
          if (result == true) {
            this.get_module()
          }
        }, error: (err) => {
          this.isLoading = false;
        }
      });
    }
  }
}
