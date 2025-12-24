import { Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatSort, MatSortModule } from '@angular/material/sort';
import Swal from 'sweetalert2';
import { AdminService } from '../../service/admin.service';
import { CommonModule } from '@angular/common';

export interface Service {
  id?: number;
  name: string;
  price: number;
  status: string;
  username: string;
}

@Component({
  selector: 'app-service-page',
  imports: [ReactiveFormsModule, FormsModule, CommonModule, MatTableModule, MatSortModule],
  templateUrl: './service-page.component.html',
  styleUrl: './service-page.component.scss',
  standalone: true
})
export class ServicePageComponent implements OnInit {
  serviceForm: FormGroup;
  dataSource: any = new MatTableDataSource<Service>();
  displayedColumns: string[] = ['id', 'name', 'price', 'status', 'actions'];
  showForm = false; // Flag to control form visibility
  isEditing = false;
  editingServiceId: number = 0;
  username: any = sessionStorage.getItem('TLWA-username');

  @ViewChild(MatSort) sort!: MatSort;

  constructor(
    private serviceService: AdminService,
    private fb: FormBuilder
  ) {
    this.serviceForm = this.fb.group({
      name: ['', [Validators.required]],
      price: ['', [Validators.required, Validators.min(0)]],
      status: ['Y', Validators.required] // Default to Active
    });
  }

  ngOnInit(): void {
    this.loadServices();
    this.dataSource.sort = this.sort;
  }

  loadServices(): void {
    this.serviceService.get_service().subscribe({
      next: (services: any) => {
        console.log('Services loaded:', services);
        this.dataSource.data = services.data;
      },
      error: (err) => {
        console.error('Error loading services:', err);
        Swal.fire('Error', 'Failed to load services', 'error');
      }
    });
  }

  toggleForm(): void {
    this.showForm = !this.showForm;
    if (!this.showForm) {
      this.resetForm();
    }
  }

  onSubmit(): void {
    if (this.serviceForm.invalid) {
      return;
    }

    const service: Service = this.serviceForm.value;
    service.username = this.username;

    if (this.isEditing && this.editingServiceId) {
      service.id = this.editingServiceId;
      this.serviceService.update_service(service).subscribe({
        next: (response: any) => {
          if (!response.error) {
            Swal.fire('Success', response.message, 'success');
            this.loadServices();
            this.toggleForm();
          } else {
            Swal.fire('Error', response.message, 'error');
          }
        },
        error: (err) => {
          Swal.fire('Error', 'Failed to update service', 'error');
        }
      });
    } else {
      this.serviceService.add_service(service).subscribe({
        next: (response: any) => {
          if (!response.error) {
            Swal.fire('Success', response.message, 'success');
            this.loadServices();
            this.toggleForm();
          } else {
            Swal.fire('Error', response.message, 'error');
          }
        },
        error: (err) => {
          Swal.fire('Error', 'Failed to add service', 'error');
        }
      });
    }
  }

  editService(service: Service): void {
    this.isEditing = true;
    this.editingServiceId = service.id!;
    this.serviceForm.patchValue(service);
    this.showForm = true; // Show the form when editing
  }

  toggleStatus(service: Service): void {
    const newStatus = service.status == 'Y' ? 'N' : 'Y';
    this.serviceService.status_service({ id: service.id!, status: newStatus, username: this.username }).subscribe({
      next: (response: any) => {
        if (!response.error) {
          Swal.fire('Success', 'Status updated successfully', 'success');
          this.loadServices();
        } else {
          Swal.fire('Error', response.message, 'error');
        }
      },
      error: (err) => {
        Swal.fire('Error', 'Failed to update status', 'error');
      }
    });
  }

  deleteService(id: number): void {
    Swal.fire({
      title: 'Are you sure?',
      text: 'You won\'t be able to revert this!',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, delete it!'
    }).then((result) => {
      if (result.isConfirmed) {
        this.serviceService.del_service({ id, username: this.username }).subscribe({
          next: (response: any) => {
            if (!response.error) {
              Swal.fire('Deleted!', response.message, 'success');
              this.loadServices();
            } else {
              Swal.fire('Error', response.message, 'error');
            }
          },
          error: (err) => {
            Swal.fire('Error', 'Failed to delete service', 'error');
          }
        });
      }
    });
  }

  resetForm(): void {
    this.serviceForm.reset();
    this.serviceForm.patchValue({ status: 'Y' });
    this.isEditing = false;
    this.editingServiceId = 0;
  }
}