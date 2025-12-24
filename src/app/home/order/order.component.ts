import { Component, OnInit, ViewChild } from '@angular/core';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatSort, MatSortModule } from '@angular/material/sort';
import Swal from 'sweetalert2';
import { AdminService } from '../../service/admin.service';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { environment } from '../../../environments/environments';

export interface Order {
  order_id: number;
  user_email: string;
  total_amount: number;
  delivery_charge: number;
  discount: number;
  amount_to_be_paid: number;
  utr: string;
  status: string;
  created_at: string;
  address: {
    name: string;
    email: string;
    phone: string;
    address: string;
    state: string;
    city: string;
    payment_type: string;
    pincode: string;
  };
  items: OrderItem[];
}

export interface OrderItem {
  product_id: number;
  image: string;
  quantity: number;
  title: string;
  price: number;
}

@Component({
  selector: 'app-order',
  imports: [ReactiveFormsModule, FormsModule, CommonModule, MatTableModule, MatSortModule],
  templateUrl: './order.component.html',
  styleUrl: './order.component.scss',
  standalone: true
})
export class OrderComponent implements OnInit {
  dataSource = new MatTableDataSource<Order>();
  displayedColumns: string[] = ['order_id', 'user_email', 'total_amount', 'status', 'created_at', 'actions'];
  statusOptions: string[] = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];
  image_url: string = environment.RQ_hostURL;
  @ViewChild(MatSort) sort!: MatSort;
  username: any = sessionStorage.getItem('TLWA-username');

  constructor(private orderService: AdminService) { }

  ngOnInit(): void {
    this.loadOrders();
    this.dataSource.sort = this.sort;
  }

  loadOrders(): void {
    this.orderService.get_orders().subscribe({
      next: (response: any) => {
        if (!response.error) {
          this.dataSource.data = response.data;
        } else {
          Swal.fire('Error', response.message, 'error');
        }
      },
      error: (err) => {
        Swal.fire('Error', 'Failed to load orders', 'error');
      }
    });
  }

  openStatusChange(order: Order): void {
    Swal.fire({
      title: 'Change Order Status',
      input: 'select',
      inputOptions: this.statusOptions.reduce((options: { [key: string]: string }, status) => {
        options[status] = status;
        return options;
      }, {}),
      inputValue: order.status,
      showCancelButton: true,
      confirmButtonText: 'Update',
      cancelButtonText: 'Cancel',
      inputValidator: (value) => {
        if (!value || value === order.status) {
          return 'Please select a different status!';
        }
        return null;
      }
    }).then((result) => {
      if (result.isConfirmed) {
        const newStatus = result.value;
        this.orderService.status_order({ id: order.order_id, status: newStatus, username: this.username }).subscribe({
          next: (response: any) => {
            if (!response.error) {
              Swal.fire('Success', response.message, 'success');
              this.loadOrders();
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

  viewDetails(order: Order): void {
    const itemsHtml = order.items.map(item => `
      <div>
        <img src="${this.image_url + item.image}" alt="${item.title}" style="width: 50px; height: 50px; object-fit: cover; margin-right: 10px;">
        <br>
        <span>${item.title} <br> (Qty: ${item.quantity}, Price: ₹${item.price})</span>
      </div>
    `).join('');

    const addressHtml = `
      <p><strong>Name:</strong> ${order.address.name}</p>
      <p><strong>Email:</strong> ${order.address.email}</p>
      <p><strong>Phone:</strong> ${order.address.phone}</p>
      <p><strong>Address:</strong> ${order.address.address}, ${order.address.city}, ${order.address.state}, ${order.address.pincode}</p>
      <p><strong>Payment Type:</strong> ${order.address.payment_type}</p>
    `;

    Swal.fire({
      title: `Order #${order.order_id} Details`,
      html: `
        <div style="text-align: left;">
          <h4>Items:</h4>
          ${itemsHtml}
          <h4>Address:</h4>
          ${addressHtml}
          <p><strong>Total Amount:</strong> ₹${order.total_amount}</p>
          <p><strong>Delivery Charge:</strong> ₹${order.delivery_charge}</p>
          <p><strong>Discount:</strong> ₹${order.discount}</p>
          <p><strong>Amount Paid:</strong> ₹${order.amount_to_be_paid}</p>
          <p><strong>UTR:</strong> ${order.utr || 'N/A'}</p>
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
      case 'Processing':
        return 'status-processing';
      case 'Shipped':
        return 'status-shipped';
      case 'Delivered':
        return 'status-delivered';
      case 'Cancelled':
        return 'status-cancelled';
      default:
        return '';
    }
  }
}