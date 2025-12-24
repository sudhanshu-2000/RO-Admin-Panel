import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { Router } from '@angular/router';
import { Location } from '@angular/common';
import Swal from 'sweetalert2';
import { AdminService } from '../../service/admin.service';

@Component({
  selector: 'app-activity-mapping',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatSidenavModule,
    MatFormFieldModule,
    MatSelectModule,
    MatInputModule,
    MatIconModule,
    MatButtonModule
  ],
  templateUrl: './activity-mapping.component.html',
  styleUrls: ['./activity-mapping.component.scss']
})
export class ActivityMappingComponent implements OnInit {
  @ViewChild('closebtnn') closeButton!: ElementRef<HTMLButtonElement>;
  update_mapping_from: FormGroup;
  update_module_form: FormGroup;
  AssignArray: Array<any> = [];
  submitted = false;
  loading = false;
  loading2 = false;
  isLoading: boolean = false;
  roleN: any = { data: [] };
  role: any = { data: [] };
  arr_activity_cat: any = { data: [] };
  role_name: string = '';
  role_id: string = '';

  constructor(
    private service: AdminService,
    private formBuilder: FormBuilder,
    private router: Router,
    private _location: Location
  ) {
    this.update_mapping_from = this.formBuilder.group({
      role_id: ['', Validators.required],
      module: [[], Validators.required]
    });

    this.update_module_form = this.formBuilder.group({
      role_id: ['', Validators.required],
      module: [[], Validators.required]
    });
  }
  ngOnInit(): void {
    this.getRolesNotAssigned();
    this.getRolesAssigned();
    this.getModules();
  }
  getRolesNotAssigned() {
    this.isLoading = true;
    this.service.get_role_not_assign().subscribe({
      next: (result) => {
        this.roleN = result;
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
        Swal.fire('Error', 'Failed to load roles not assigned', 'error');
      }
    });
  }
  getRolesAssigned() {
    this.isLoading = true;
    this.service.get_role_assign().subscribe({
      next: (result) => {
        this.role = result;
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
        Swal.fire('Error', 'Failed to load roles assigned', 'error');
      }
    });
  }
  getModules() {
    this.isLoading = true;
    this.service.get_module().subscribe({
      next: (result) => {
        this.arr_activity_cat = result;
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
        Swal.fire('Error', 'Failed to load modules', 'error');
      }
    });
  }
  update_Activity_mapping_from() {
    this.submitted = true;
    if (this.update_mapping_from.invalid) {
      return;
    }
    this.loading2 = true;
    const data = {
      username: sessionStorage.getItem('TLWA-username'),
      role_id: this.update_mapping_from.value.role_id,
      module: this.update_mapping_from.value.module
    };
    this.service.assign_module(data).subscribe({
      next: (result: any) => {
        if (result.status) {
          this.loading2 = false;
          Swal.fire('Module', result.message, 'success');
          this.getRolesNotAssigned();
          this.getRolesAssigned();
          this.getModules();
          this.update_mapping_from.reset({ role_id: '', module: [] });
          this.submitted = false;
        } else {
          Swal.fire('Error', result.message || 'Failed to assign module', 'error');
        }
      },
      error: () => {
        this.loading2 = false;
        Swal.fire('Error', 'Failed to assign module', 'error');
      }
    });
  }
  refreshMenu(): void {
    this.closeButton?.nativeElement.click();
    this.service.refreshMenuData();
  }
  status_role(id: string, status: string) {
    this.loading2 = true;
    const data = {id,status,username: sessionStorage.getItem('TLWA-username')};
    this.service.status_role(data).subscribe({
      next: (result: any) => {
        if (result.status) {
          this.loading2 = false;
          this.getRolesNotAssigned();
          this.getRolesAssigned();
          this.getModules();
          Swal.fire('Success', 'Role status updated', 'success');
        } else {
          Swal.fire('Error', result.message || 'Failed to update role status', 'error');
        }
      },
      error: () => {
        this.loading2 = false;
        Swal.fire('Error', 'Failed to update role status', 'error');
      }
    });
  }
  clicktoview(id: string) {
    this.loading2 = true;
    const data = { username: sessionStorage.getItem('TLWA-username'), id };
    this.service.get_assign_module(data).subscribe({
      next: (result: any) => {
        if (result.status) {
          this.loading2 = false;
          this.AssignArray = result.data || [];
        } else {
          Swal.fire('Error', result.message || 'Failed to fetch assigned modules', 'error');
        }
      },
      error: () => {
        this.loading2 = false;
        Swal.fire('Error', 'Failed to fetch assigned modules', 'error');
      }
    });
  }
  clicktoview2(id: string, role: string) {
    this.role_name = role;
    this.role_id = id;
    this.loading2 = true;
    const data = { username: sessionStorage.getItem('TLWA-username'), id };
    this.service.get_assign_moduleid(data).subscribe({
      next: (result: any) => {
        this.loading2 = false;
        if (result.status) {
          this.AssignArray = (result.data || []).map((obj: any) => obj.module);
          this.update_module_form.patchValue({ role_id: id, module: this.AssignArray });
        } else {
          Swal.fire('Error', result.message || 'Failed to fetch assigned modules', 'error');
        }
      },
      error: () => {
        this.loading2 = false;
        Swal.fire('Error', 'Failed to fetch assigned modules', 'error');
      }
    });
  }
  update_module() {
    if (this.update_module_form.invalid) {
      return;
    }
    this.loading = true;
    const data = {
      username: sessionStorage.getItem('TLWA-username'),
      role_id: this.update_module_form.value.role_id,
      module: this.update_module_form.value.module
    };
    this.service.update_assign_module(data).subscribe({
      next: (result: any) => {
        this.loading = false;
        if (result.status) {
          Swal.fire('Update!', result.message, 'success');
          this.refreshMenu();
          this.getRolesAssigned();
        } else {
          Swal.fire('Error', result.message || 'Failed to update module', 'error');
        }
      },
      error: () => {
        this.loading = false;
        Swal.fire('Error', 'Failed to update module', 'error');
      }
    });
  }
}