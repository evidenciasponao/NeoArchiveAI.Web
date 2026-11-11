import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { Category } from '../../core/models/category.model';
import { CategoryService } from '../../core/services/category.service';

@Component({
  selector: 'app-categories',
  imports: [FormsModule, RouterLink],
  templateUrl: './categories.html',
  styleUrl: './categories.scss'
})
export class Categories implements OnInit {
  private readonly categoryService = inject(CategoryService);

  readonly categories = signal<Category[]>([]);
  readonly isLoading = signal(true);
  readonly isSaving = signal(false);
  readonly deletingCategoryId = signal<string | null>(null);
  readonly errorMessage = signal('');
  readonly successMessage = signal('');

  name = '';
  description = '';
  editingCategoryId: string | null = null;

  ngOnInit(): void {
    this.loadCategories();
  }

  loadCategories(): void {
    this.isLoading.set(true);
    this.errorMessage.set('');
    this.categoryService.getCategories().subscribe({
      next: categories => {
        this.categories.set(categories);
        this.isLoading.set(false);
      },
      error: error => {
        console.error('Failed to load categories:', error);
        this.errorMessage.set('Unable to load categories.');
        this.isLoading.set(false);
      }
    });
  }

  saveCategory(): void {
    const name = this.name.trim();
    const description = this.description.trim();
    this.errorMessage.set('');
    this.successMessage.set('');

    if (!name) {
      this.errorMessage.set('Category name is required.');
      return;
    }
    if (name.length > 100) {
      this.errorMessage.set('Category name cannot exceed 100 characters.');
      return;
    }
    if (description.length > 500) {
      this.errorMessage.set('Description cannot exceed 500 characters.');
      return;
    }

    this.isSaving.set(true);
    const request = { name, description };
    const save = this.editingCategoryId
      ? this.categoryService.updateCategory(this.editingCategoryId, request)
      : this.categoryService.createCategory(request);

    save.subscribe({
      next: category => {
        if (this.editingCategoryId) {
          this.categories.update(items => items.map(item =>
            item.id === category.id ? category : item
          ));
          this.successMessage.set('Category updated successfully.');
        } else {
          this.categories.update(items => [...items, category]);
          this.successMessage.set('Category created successfully.');
        }
        this.resetForm();
        this.isSaving.set(false);
      },
      error: error => {
        console.error('Failed to save category:', error);
        this.errorMessage.set('Unable to save category.');
        this.isSaving.set(false);
      }
    });
  }

  editCategory(category: Category): void {
    this.editingCategoryId = category.id;
    this.name = category.name;
    this.description = category.description;
    this.errorMessage.set('');
    this.successMessage.set('');
  }

  cancelEdit(): void {
    this.resetForm();
  }

  deleteCategory(category: Category): void {
    if (this.deletingCategoryId() !== null) {
      return;
    }
    if (!window.confirm(`Delete category "${category.name}"?`)) {
      return;
    }

    this.errorMessage.set('');
    this.successMessage.set('');
    this.deletingCategoryId.set(category.id);
    this.categoryService.deleteCategory(category.id).subscribe({
      next: () => {
        this.categories.update(items => items.filter(item => item.id !== category.id));
        if (this.editingCategoryId === category.id) {
          this.resetForm();
        }
        this.successMessage.set('Category deleted successfully.');
        this.deletingCategoryId.set(null);
      },
      error: error => {
        console.error('Failed to delete category:', error);
        this.errorMessage.set('Unable to delete category.');
        this.deletingCategoryId.set(null);
      }
    });
  }

  private resetForm(): void {
    this.name = '';
    this.description = '';
    this.editingCategoryId = null;
  }
}
