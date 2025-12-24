import { Component, OnInit, ViewChild } from '@angular/core';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AdminService } from '../../service/admin.service';
import Swal from 'sweetalert2';

export interface ServiceRequest {
  id: number;
  name: string;
  email: string;
  mobile: string;
  address: string;
  pincode: string;
  serviceType: number;
  service_name: string;
  price: number;
  status: string;
  created_at: string;
}

@Component({
  selector: 'app-service-request',
  imports: [CommonModule, FormsModule, ReactiveFormsModule, MatTableModule, MatSortModule],
  templateUrl: './service-request.component.html',
  styleUrl: './service-request.component.scss'
})
export class ServiceRequestComponent {
  dataSource = new MatTableDataSource<ServiceRequest>();
  displayedColumns: string[] = ['id', 'name', 'email', 'mobile', 'address', 'pincode', 'service_name',  'price', 'status', 'created_at', 'actions'];
  statusOptions: string[] = ['Pending', 'In Progress', 'Completed', 'Cancelled'];
  username: any = sessionStorage.getItem('TLWA-username');
  @ViewChild(MatSort) sort!: MatSort;

  constructor(private adminService: AdminService) { }

  ngOnInit(): void {
    this.loadServiceRequests();
    this.dataSource.sort = this.sort;
  }

  loadServiceRequests(): void {
    this.adminService.get_ServiceRequests().subscribe({
      next: (response: any) => {
        if (!response.error) {
          this.dataSource.data = response.data;
        } else {
          Swal.fire('Error', response.message, 'error');
        }
      },
      error: (err) => {
        Swal.fire('Error', 'Failed to load service requests', 'error');
      }
    });
  }

  openStatusChange(request: ServiceRequest): void {
    Swal.fire({
      title: 'Change Service Request Status',
      input: 'select',
      inputOptions: this.statusOptions.reduce((options: { [key: string]: string }, status) => {
        options[status] = status;
        return options;
      }, {}),
      inputValue: request.status,
      showCancelButton: true,
      confirmButtonText: 'Update',
      cancelButtonText: 'Cancel',
      inputValidator: (value) => {
        if (!value || value === request.status) {
          return 'Please select a different status!';
        }
        return null;
      }
    }).then((result) => {
      if (result.isConfirmed) {
        const newStatus = result.value;
        this.adminService.update_ServiceRequestStatus({ id: request.id, status: newStatus, username: this.username }).subscribe({
          next: (response: any) => {
            if (!response.error) {
              Swal.fire('Success', response.message, 'success');
              this.loadServiceRequests();
            } else {
              Swal.fire('Error', response.message, 'error');
            }
          },
          error: (err) => {
            Swal.fire('Error', 'Failed to update status', 'error');
          }
        });
      }
    });
  }

  viewDetails(request: ServiceRequest): void {
    Swal.fire({
      title: `Service Request #${request.id} Details`,
      html: `
        <div style="text-align: left;">
          <p><strong>Request ID:</strong> ${request.id}</p>
          <p><strong>Name:</strong> ${request.name}</p>
          <p><strong>Email:</strong> ${request.email}</p>
          <p><strong>Mobile:</strong> ${request.mobile}</p>
          <p><strong>Address:</strong> ${request.address}, ${request.pincode}</p>
          <p><strong>Service:</strong> ${request.service_name}</p>
          <p><strong>Service Price:</strong> ₹${request.price}/-</p>
          <p><strong>Status:</strong> ${request.status}</p>
          <p><strong>Created At:</strong> ${new Date(request.created_at).toLocaleString()}</p>
        </div>
      `,
      showCloseButton: true,
      width: '600px'
    });
  }
  getStatusClass(status: string): string {
    switch (status) {
      case 'Pending':
        return 'status-pending';
      case 'In Progress':
        return 'status-in-progress';
      case 'Completed':
        return 'status-completed';
      case 'Cancelled':
        return 'status-cancelled';
      default:
        return '';
    }
  }
}
