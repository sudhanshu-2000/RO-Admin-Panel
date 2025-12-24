import { Component, OnInit } from '@angular/core';
import { AdminService } from '../../service/admin.service';
import { BaseChartDirective } from 'ng2-charts';
import { ChartData, ChartType, ChartConfiguration } from 'chart.js';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, BaseChartDirective, RouterModule],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit {
  metrics: any = {};
  isLoading = true;
  selectedPeriod: string = 'month';

  public salesChartData: ChartData<'line'> = {
    labels: [],
    datasets: [
      {
        data: [],
        label: 'Sales (₹)',
        borderColor: '#007bff',
        backgroundColor: 'rgba(0, 123, 255, 0.1)',
        fill: true
      }
    ]
  };
  public salesChartOptions: ChartConfiguration['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: true }
    }
  };
  public salesChartType: ChartType = 'line';

  public orderChartData: ChartData<'line'> = {
    labels: [],
    datasets: [
      {
        data: [],
        label: 'Orders',
        borderColor: '#28a745',
        backgroundColor: 'rgba(40, 167, 69, 0.1)',
        fill: true
      }
    ]
  };
  public orderChartOptions: ChartConfiguration['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: true }
    }
  };
  public orderChartType: ChartType = 'line';

  public serviceRequestsChartData: ChartData<'pie'> = {
    labels: [],
    datasets: [
      {
        data: [],
        backgroundColor: ['#007bff', '#28a745', '#dc3545', '#ffc107']
      }
    ]
  };
  public serviceRequestsChartOptions: ChartConfiguration['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'top' }
    }
  };
  public serviceRequestsChartType: ChartType = 'pie';

  public ordersByStatusChartData: ChartData<'pie'> = {
    labels: [],
    datasets: [
      {
        data: [],
        backgroundColor: ['#007bff', '#28a745', '#dc3545', '#ffc107', '#6f42c1', '#fd7e14']
      }
    ]
  };
  public ordersByStatusChartOptions: ChartConfiguration['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'top' }
    }
  };
  public ordersByStatusChartType: ChartType = 'pie';

  public callRequestsChartData: ChartData<'pie'> = {
    labels: [],
    datasets: [
      {
        data: [],
        backgroundColor: ['#007bff', '#28a745', '#dc3545']
      }
    ]
  };
  public callRequestsChartOptions: ChartConfiguration['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'top' }
    }
  };
  public callRequestsChartType: ChartType = 'pie';

  constructor(private adminService: AdminService) { }

  ngOnInit(): void {
    this.loadMetrics();
  }

  loadMetrics(): void {
    this.isLoading = true;
    this.adminService.get_Dashboard(this.selectedPeriod).subscribe({
      next: (data) => {
        this.metrics = data.data;
        this.updateCharts();
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Error loading dashboard metrics:', err);
        this.isLoading = false;
      }
    });
  }

  updateCharts(): void {
    let labelKey: string;
    switch (this.selectedPeriod) {
      case 'day':
        labelKey = 'day';
        break;
      case 'week':
        labelKey = 'week';
        break;
      case 'year':
        labelKey = 'year';
        break;
      case 'month':
      default:
        labelKey = 'month';
        break;
    }

    this.salesChartData.labels = this.metrics.salesTrend.map((item: any) => item[labelKey]);
    this.salesChartData.datasets[0].data = this.metrics.salesTrend.map((item: any) => item.sales);
    this.salesChartData.datasets[0].label = `${this.selectedPeriod.charAt(0).toUpperCase() + this.selectedPeriod.slice(1)}ly Sales (₹)`;

    this.orderChartData.labels = this.metrics.orderTrend.map((item: any) => item[labelKey]);
    this.orderChartData.datasets[0].data = this.metrics.orderTrend.map((item: any) => item.orders);
    this.orderChartData.datasets[0].label = `${this.selectedPeriod.charAt(0).toUpperCase() + this.selectedPeriod.slice(1)}ly Orders`;

    this.serviceRequestsChartData.labels = this.metrics.serviceRequestsByStatus.map((item: any) => item.status);
    this.serviceRequestsChartData.datasets[0].data = this.metrics.serviceRequestsByStatus.map((item: any) => item.count);

    this.ordersByStatusChartData.labels = this.metrics.ordersByStatus.map((item: any) => item.status);
    this.ordersByStatusChartData.datasets[0].data = this.metrics.ordersByStatus.map((item: any) => item.count);

    this.callRequestsChartData.labels = this.metrics.callRequestsByStatus.map((item: any) => item.status);
    this.callRequestsChartData.datasets[0].data = this.metrics.callRequestsByStatus.map((item: any) => item.count);
  }

  onPeriodChange(): void {
    this.loadMetrics();
  }
}