import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { FormsModule } from '@angular/forms'; // Import FormsModule for ngModel
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import Swal from 'sweetalert2';
import { AdminService } from '../../service/admin.service';

@Component({
  selector: 'app-role',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule, // Add FormsModule for ngModel
    MatSidenavModule,
    MatSlideToggleModule,
    MatFormFieldModule,
    MatInputModule
  ],
  templateUrl: './role.component.html',
  styleUrls: ['./role.component.scss']
})
export class RoleComponent implements OnInit {
  @ViewChild('offcanvasClose', { static: false }) offcanvasClose!: ElementRef<HTMLButtonElement>;
  arr: any = { data: [] };
  addcatdata: FormGroup;
  updateform: FormGroup;
  submitted = false;
  loading = false;
  loading2 = false;
  filterText: string = '';

  constructor(
    private service: AdminService,
    private formBuilder: FormBuilder
  ) {
    this.addcatdata = this.formBuilder.group({
      display_name: ['', Validators.required],
      name: ['', Validators.required],
      delete_d: [false],
      update_d: [false],
      view_d: [{ value: true, disabled: true }],
      add_d: [false],
      status_d: [false]
    });

    this.updateform = this.formBuilder.group({
      dname: ['', Validators.required],
      name: ['', Validators.required],
      id: ['', Validators.required],
      delete_d: [false],
      update_d: [false],
      view_d: [{ value: true, disabled: true }],
      add_d: [false],
      status_d: [false]
    });
  }

  ngOnInit(): void {
    this.getRoles();
  }

  getRoles() {
    this.loading = true;
    this.service.get_role().subscribe({
      next: (result: any) => {
        this.arr = {
          data: (result.data || []).map((role: any) => ({
            ...role,
            view: role.view === 'true',
            add_d: role.add_d === 'true',
            delete_d: role.delete_d === 'true',
            update_d: role.update_d === 'true',
            status_d: role.status_d === 'true'
          }))
        };
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        Swal.fire('Error', 'Failed to load roles', 'error');
      }
    });
  }

  addcatfrom() {
    this.submitted = true;
    if (this.addcatdata.invalid) {
      return;
    }
    this.loading2 = true;
    const roleData = {
      name: this.addcatdata.value.name,
      display_name: this.addcatdata.value.display_name,
      delete_d: this.addcatdata.value.delete_d,
      update_d: this.addcatdata.value.update_d,
      add_d: this.addcatdata.value.add_d,
      status_d: this.addcatdata.value.status_d,
      username: sessionStorage.getItem('TLWA-username')
    };
    this.service.add_role(roleData).subscribe({
      next: (result: any) => {
        if (result.status) {
          this.getRoles();
          this.submitted = false;
          this.addcatdata.patchValue({
            display_name: '',
            name: '',
            delete_d: false,
            update_d: false,
            add_d: false,
            status_d: false,
            view_d: true
          });
          Swal.fire('Success', 'Role added successfully', 'success');
        } else {
          Swal.fire('Error', result.message || 'Failed to add role', 'error');
        }
        this.loading2 = false;
      },
      error: () => {
        this.loading2 = false;
        Swal.fire('Error', 'Failed to add role', 'error');
      }
    });
  }

  del(id: string) {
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
        this.loading2 = true;
        this.service.del_role(id).subscribe({
          next: (result: any) => {
            if (result.status) {
              Swal.fire('Deleted!', 'Your Role deleted successfully.', 'success');
              this.getRoles();
            } else {
              Swal.fire('Error', result.message || 'Unknown error occurred.', 'error');
            }
            this.loading2 = false;
          },
          error: () => {
            this.loading2 = false;
            Swal.fire('Error', 'Failed to delete role', 'error');
          }
        });
      }
    });
  }

  find(id: string) {
    const role = this.arr.data.find((o: any) => o.id === id);
    if (role) {
      this.updateform.patchValue({
        dname: role.display_name,
        name: role.name,
        id: role.id,
        delete_d: role.delete_d,
        update_d: role.update_d,
        add_d: role.add_d,
        status_d: role.status_d
      });
    }
  }

  updatesubmit() {
    if (this.updateform.invalid) {
      return;
    }
    this.loading = true;
    const roleData = {
      id: this.updateform.value.id,
      name: this.updateform.value.name,
      display_name: this.updateform.value.dname,
      delete_d: this.updateform.value.delete_d,
      update_d: this.updateform.value.update_d,
      add_d: this.updateform.value.add_d,
      status_d: this.updateform.value.status_d,
      username: sessionStorage.getItem('TLWA-username')
    };
    this.service.update_role(roleData).subscribe({
      next: (result: any) => {
        if (result.status) {
          this.getRoles();
          this.offcanvasClose?.nativeElement.click();
          Swal.fire('Success', 'Role updated successfully', 'success');
        } else {
          Swal.fire('Error', result.message || 'Failed to update role', 'error');
        }
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        Swal.fire('Error', 'Failed to update role', 'error');
      }
    });
  }

  filteredData(): any[] {
    if (!this.filterText) {
      return this.arr.data || [];
    }
    return (this.arr.data || []).filter((item: any) =>
      Object.values(item).some((val: any) =>
        val?.toString().toLowerCase().includes(this.filterText.toLowerCase())
      )
    );
  }
}