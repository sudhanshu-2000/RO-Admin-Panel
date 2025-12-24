import { Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { CommonModule } from '@angular/common';
import { AdminService } from '../../service/admin.service';
import Swal from 'sweetalert2';

export interface CallRequest {
  id: number;
  mobile: string;
  status: string;
  created_at: string;
}

@Component({
  selector: 'app-call-request',
  imports: [CommonModule, FormsModule, ReactiveFormsModule, MatTableModule, MatSortModule],
  templateUrl: './call-request.component.html',
  styleUrl: './call-request.component.scss'
})
export class CallRequestComponent {
  dataSource = new MatTableDataSource<CallRequest>();
  displayedColumns: string[] = ['id', 'mobile', 'status', 'created_at', 'actions'];
  statusOptions: string[] = ['Pending', 'Contacted', 'Cancelled'];
  username: any = sessionStorage.getItem('TLWA-username');
  @ViewChild(MatSort) sort!: MatSort;

  constructor(private adminService: AdminService) { }

  ngOnInit(): void {
    this.loadCallRequests();
    this.dataSource.sort = this.sort;
  }

  loadCallRequests(): void {
    this.adminService.get_CallRequests().subscribe({
      next: (response: any) => {
        if (!response.error) {
          this.dataSource.data = response.data;
        } else {
          Swal.fire('Error', response.message, 'error');
        }
      },
      error: (err) => {
        Swal.fire('Error', 'Failed to load call requests', 'error');
      }
    });
  }

  openStatusChange(request: CallRequest): void {
    Swal.fire({
      title: 'Change Call Request Status',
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
        this.adminService.update_CallRequestStatus({ id: request.id, status: newStatus, username: this.username }).subscribe({
          next: (response: any) => {
            if (!response.error) {
              Swal.fire('Success', response.message, 'success');
              this.loadCallRequests();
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

  viewDetails(request: CallRequest): void {
    Swal.fire({
      title: `Call Request #${request.id} Details`,
      html: `
        <div style="text-align: left;">
          <p><strong>Request ID:</strong> ${request.id}</p>
          <p><strong>Mobile:</strong> ${request.mobile}</p>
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
      case 'Contacted':
        return 'status-contacted';
      case 'Cancelled':
        return 'status-cancelled';
      default:
        return '';
    }
  }
}