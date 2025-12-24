import { Component, OnInit } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { AdminService } from '../../service/admin.service';
import { CommonModule } from '@angular/common';
import * as bootstrap from 'bootstrap';
import { environment } from '../../../environments/environments';
import { CdkDragDrop, DragDropModule, moveItemInArray } from '@angular/cdk/drag-drop';

export interface Product {
  id: number;
  title: string;
  images: { id: number; image: string }[];
  description: string;
  descriptionimage: { id: number; image: string }[];
  totalBuy: number;
  rating: number;
  color: string;
  price: number;
  inStock: number;
  status: 'Y' | 'N';
  date: string;
  specifications: { key: string; value: string }[];
}

interface ImagePreview {
  id?: number;
  url?: string;
  file?: File;
}

@Component({
  selector: 'app-product',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, DragDropModule],
  templateUrl: './product.component.html',
  styleUrls: ['./product.component.scss']
})
export class ProductComponent implements OnInit {
  products: Product[] = [];
  productForm: FormGroup;
  images: ImagePreview[] = [];
  descriptionImages: ImagePreview[] = [];
  isEditMode = false;
  editProductId: number | null = null;
  minImages = 1;
  maxImages = 5;
  minDescImages = 0;
  maxDescImages = 5;
  get_image_url: string = environment.get_image;
  username: string | null = sessionStorage.getItem('TLWA-username');

  constructor(private productService: AdminService, private fb: FormBuilder) {
    this.productForm = this.fb.group({
      title: ['', [Validators.required, Validators.minLength(3)]],
      description: ['', [Validators.required, Validators.minLength(10)]],
      totalBuy: [0, [Validators.min(0)]],
      rating: [0, [Validators.min(0), Validators.max(5)]],
      color: ['', [Validators.required]],
      price: ['', [Validators.required, Validators.min(0)]],
      inStock: [0, [Validators.min(0)]],
      status: ['Y', Validators.required],
      specifications: this.fb.array([]) // Initialize FormArray for specifications
    });
  }

  ngOnInit(): void {
    this.loadProducts();
  }

  // Getter for specifications FormArray
  get specifications(): FormArray {
    return this.productForm.get('specifications') as FormArray;
  }

  // Create a specification form group
  createSpecification(spec: { key: string; } = { key: '' }): FormGroup {
    return this.fb.group({
      key: [spec.key, [Validators.required, Validators.minLength(2)]]
    });
  }

  // Add a new specification
  addSpecification(): void {
    this.specifications.push(this.createSpecification());
  }

  // Remove a specification
  removeSpecification(index: number): void {
    this.specifications.removeAt(index);
  }

  // Load products
  loadProducts(): void {
    this.productService.get_products().subscribe({
      next: (response: any) => {
        this.products = response.data;
      },
      error: (err) => console.error('Error fetching products:', err)
    });
  }

  // Handle image selection
  onImagesSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files) {
      const newFiles = Array.from(input.files).slice(0, this.maxImages - this.images.length);
      newFiles.forEach(file => {
        const reader = new FileReader();
        reader.onload = (e) => {
          if (e.target?.result) {
            this.images.push({ url: e.target.result as string, file });
          }
        };
        reader.readAsDataURL(file);
      });
    }
  }

  onDescriptionImagesSelected(event: Event): void {
    const input = event?.target as HTMLInputElement;
    if (input?.files) {
      const newFiles = Array.from(input?.files).slice(0, this.maxDescImages - this.descriptionImages.length);
      newFiles.forEach(file => {
        const reader = new FileReader();
        reader.onload = (e) => {
          if (e?.target?.result) {
            this.descriptionImages.push({ url: e?.target?.result as string, file });
          }
        };
        reader.readAsDataURL(file);
      });
    }
  }

  updateImage(event: Event, index: number): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      const file = input.files[0];
      const reader = new FileReader();
      reader.onload = (e) => {
        if (e.target?.result) {
          this.images[index] = {
            id: this.images[index].id,
            url: e.target.result as string,
            file
          };
        }
      };
      reader.readAsDataURL(file);
    }
  }

  updateDescriptionImage(event: Event, index: number): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      const file = input.files[0];
      const reader = new FileReader();
      reader.onload = (e) => {
        if (e.target?.result) {
          this.descriptionImages[index] = {
            id: this.descriptionImages[index].id,
            url: e.target.result as string,
            file
          };
        }
      };
      reader.readAsDataURL(file);
    }
  }

  removeImage(index: number): void {
    this.images.splice(index, 1);
  }

  removeDescriptionImage(index: number): void {
    this.descriptionImages.splice(index, 1);
  }

  openCreateModal(): void {
    this.isEditMode = false;
    this.editProductId = null;
    this.productForm.reset({ totalBuy: 0, rating: 0, color: '', inStock: 0, status: 'Y' });
    this.specifications.clear();
    this.images = [];
    this.descriptionImages = [];
    const modal = new bootstrap.Modal(document.getElementById('productModal')!);
    modal.show();
  }

  openEditModal(product: Product): void {
    this.isEditMode = true;
    this.editProductId = product.id;
    this.productForm.patchValue(product);
    this.specifications.clear();
    product.specifications.forEach(spec => {
      this.specifications.push(this.createSpecification(spec));
    });
    this.images = product.images.map(img => ({
      id: img.id,
      url: `${this.get_image_url}assets/img/${img.image}`
    }));
    this.descriptionImages = product.descriptionimage.map(img => ({
      id: img.id,
      url: `${this.get_image_url}assets/img/${img.image}`
    }));
    const modal = new bootstrap.Modal(document.getElementById('productModal')!);
    modal.show();
  }

  onSubmit(): void {
    if (this.productForm.invalid) {
      this.productForm.markAllAsTouched();
      return;
    }
    if (!this.isEditMode) {
      if (this.images.length < this.minImages || this.images.length > this.maxImages) {
        alert(`Please provide between ${this.minImages} and ${this.maxImages} product images.`);
        return;
      }
      if (this.descriptionImages.length < this.minDescImages || this.descriptionImages.length > this.maxDescImages) {
        alert(`Please provide between ${this.minDescImages} and ${this.maxDescImages} description images.`);
        return;
      }
    }
    const formData = new FormData();
    Object.keys(this.productForm.value).forEach(key => {
      if (key !== 'specifications') {
        formData.append(key, this.productForm.value[key]);
      }
    });
    // Append specifications as JSON
    formData.append('specifications', JSON.stringify(this.specifications.value));
    // Handle images
    const newImageFiles: File[] = [];
    const imageIds: number[] = this.images.map(img => img.id || 0);
    this.images.forEach(img => {
      if (img.file) {
        newImageFiles.push(img.file);
      }
    });
    newImageFiles.forEach(file => formData.append('images', file));
    // Handle description images
    const newDescriptionImageFiles: File[] = [];
    const descriptionImageIds: number[] = this.descriptionImages.map(img => img.id || 0);
    this.descriptionImages.forEach(img => {
      if (img.file) {
        newDescriptionImageFiles.push(img.file);
      }
    });
    newDescriptionImageFiles.forEach(file => formData.append('descriptionimage', file));
    // Append image IDs
    formData.append('descriptionImageIds', JSON.stringify(descriptionImageIds));
    formData.append('imageIds', JSON.stringify(imageIds));
    formData.append('username', this.username || '');
    if (this.isEditMode) {
      formData.append('id', this.editProductId!.toString());
    }
    // Debug FormData
    for (let [key, value] of formData.entries()) {
      console.log(key, value);
    }
    const request = this.isEditMode ? this.productService.updateProduct(formData) : this.productService.add_products(formData);
    request.subscribe({
      next: () => {
        this.loadProducts();
        const modal = bootstrap.Modal.getInstance(document.getElementById('productModal')!);
        modal?.hide();
      },
      error: (err: any) => {
        console.error('Error saving product:', err);
      }
    });
  }

  deleteProduct(id: number): void {
    if (confirm('Are you sure you want to delete this product?')) {
      this.productService.deleteProduct(id).subscribe({
        next: () => this.loadProducts(),
        error: (err: any) => {
          console.error('Error deleting product:', err);
        }
      });
    }
  }

  restrictMax(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.valueAsNumber > 5) {
      input.value = '5';
      this.productForm.get('rating')?.patchValue(5);
    }
  }
  dropImage(event: CdkDragDrop<any[]>, product: any, arrayType: 'images' | 'descriptionimage') {
    const array = product[arrayType];
    if (!array) return;
    // Reorder the array
    moveItemInArray(array, event.previousIndex, event.currentIndex);
    
    // Update the product in the products array
    const productIndex = this.products.findIndex(p => p.id === product.id);
    this.products[productIndex] = { ...product, [arrayType]: [...array] };
    const ar: any = [];
    for (let index = 0; index < this.products[productIndex][arrayType].length; index++) {
      const element = array[index];
      ar.push({ id: index + 1, image: element.image });
    }
    this.productService.update_product_location({ id: product.id, array: ar, type: arrayType, username: this.username }).subscribe({
      next: (response: any) => {
        this.loadProducts();
      },
      error: (err: any) => {
        console.error('Error updating product location:', err);
      }
    });
  }
}