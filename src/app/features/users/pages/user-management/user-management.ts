import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { AuthService } from '../../../../core/services/auth.service';
import { UserManagementService } from '../../../../core/services/user-management.service';
import {
  CreateUserRequest,
  ManagedUser,
  UpdateUserRequest
} from '../../../../core/models/user-management.model';

@Component({
  selector: 'app-user-management',
  imports: [FormsModule, RouterLink],
  templateUrl: './user-management.html',
  styleUrl: './user-management.scss'
})
export class UserManagement implements OnInit {
  private readonly userManagementService = inject(UserManagementService);
  private readonly authService = inject(AuthService);

  readonly currentUser = this.authService.currentUser;
  readonly users = signal<ManagedUser[]>([]);
  readonly isLoading = signal(true);
  readonly isSaving = signal(false);
  readonly deletingUserId = signal<string | null>(null);
  readonly errorMessage = signal('');
  readonly successMessage = signal('');
  readonly validationMessages = signal<string[]>([]);

  firstName = '';
  lastName = '';
  email = '';
  password = '';
  editingUserId: string | null = null;

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
    this.isLoading.set(true);
    this.clearMessages();

    this.userManagementService.getUsers().subscribe({
      next: response => {
        this.users.set(response.users);
        this.isLoading.set(false);
      },
      error: error => {
        this.handleApiError(error, 'load users');
        this.isLoading.set(false);
      }
    });
  }

  saveUser(): void {
    this.clearMessages();

    const validationError = this.validateForm();
    if (validationError) {
      this.errorMessage.set(validationError);
      return;
    }

    this.isSaving.set(true);
    const profile: UpdateUserRequest = {
      firstName: this.firstName.trim(),
      lastName: this.lastName.trim(),
      email: this.email.trim()
    };

    if (this.editingUserId) {
      this.userManagementService
        .updateUser(this.editingUserId, profile)
        .subscribe({
          next: response => {
            this.users.update(users => users.map(user =>
              user.id === response.user.id ? response.user : user
            ));
            this.successMessage.set('User updated successfully.');
            this.resetForm();
            this.isSaving.set(false);
          },
          error: error => {
            this.handleApiError(error, 'update user');
            this.isSaving.set(false);
          }
        });
      return;
    }

    const request: CreateUserRequest = {
      ...profile,
      password: this.password
    };

    this.userManagementService.createUser(request).subscribe({
      next: user => {
        this.users.update(users => [...users, user]);
        this.successMessage.set('User created successfully.');
        this.resetForm();
        this.isSaving.set(false);
      },
      error: error => {
        this.handleApiError(error, 'create user');
        this.isSaving.set(false);
      }
    });
  }

  editUser(user: ManagedUser): void {
    this.editingUserId = user.id;
    this.firstName = user.firstName;
    this.lastName = user.lastName;
    this.email = user.email;
    this.password = '';
    this.clearMessages();
  }

  cancelEdit(): void {
    this.resetForm();
    this.clearMessages();
  }

  deleteUser(user: ManagedUser): void {
    if (this.deletingUserId() !== null || user.id === this.currentUser()?.id) {
      return;
    }

    if (!window.confirm(`Delete user "${user.firstName} ${user.lastName}"?`)) {
      return;
    }

    this.clearMessages();
    this.deletingUserId.set(user.id);

    this.userManagementService.deleteUser(user.id).subscribe({
      next: () => {
        this.users.update(users => users.filter(item => item.id !== user.id));
        if (this.editingUserId === user.id) {
          this.resetForm();
        }
        this.successMessage.set('User deleted successfully.');
        this.deletingUserId.set(null);
      },
      error: error => {
        this.handleApiError(error, 'delete user');
        this.deletingUserId.set(null);
      }
    });
  }

  private validateForm(): string | null {
    const firstName = this.firstName.trim();
    const lastName = this.lastName.trim();
    const email = this.email.trim();

    if (!firstName || !lastName || !email) {
      return 'First name, last name, and email are required.';
    }
    if (firstName.length > 100 || lastName.length > 100) {
      return 'First and last names cannot exceed 100 characters.';
    }
    if (email.length > 200 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return 'Enter a valid email address with no more than 200 characters.';
    }

    if (!this.editingUserId) {
      if (this.password.length < 8 ||
          !/[A-Z]/.test(this.password) ||
          !/[a-z]/.test(this.password) ||
          !/[0-9]/.test(this.password)) {
        return 'Password must be at least 8 characters and include uppercase, lowercase, and a number.';
      }
    }

    return null;
  }

  private handleApiError(error: unknown, action: string): void {
    this.validationMessages.set([]);

    if (!(error instanceof HttpErrorResponse)) {
      this.errorMessage.set(`Unable to ${action}. Please try again.`);
      return;
    }

    if (error.status === 401) {
      this.errorMessage.set('Your session is invalid or expired. Please sign in again.');
      return;
    }
    if (error.status === 403) {
      this.errorMessage.set('You are not authorized to manage users.');
      return;
    }
    if (error.status === 409) {
      this.errorMessage.set(
        error.error?.message ?? 'This change conflicts with an existing user.'
      );
      return;
    }
    if (error.status === 400) {
      const details = error.error?.details as Record<string, string[]> | undefined;
      const messages = details ? Object.values(details).flat() : [];
      this.validationMessages.set(messages);
      this.errorMessage.set(
        messages.length > 0
          ? 'Please correct the highlighted validation issues.'
          : error.error?.message ?? 'The submitted user information is invalid.'
      );
      return;
    }

    this.errorMessage.set(`Unable to ${action}. Please try again.`);
  }

  private clearMessages(): void {
    this.errorMessage.set('');
    this.successMessage.set('');
    this.validationMessages.set([]);
  }

  private resetForm(): void {
    this.firstName = '';
    this.lastName = '';
    this.email = '';
    this.password = '';
    this.editingUserId = null;
  }
}
