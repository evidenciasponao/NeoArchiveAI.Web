import { Routes } from '@angular/router';

import { authGuard } from './core/guards/auth-guard';
import { adminGuard } from './core/guards/admin-guard';

export const routes: Routes = [

  {
    path: 'login',
    loadComponent: () =>
      import('./features/auth/pages/login/login')
        .then(m => m.Login)
  },

  {
    path: 'dashboard',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/dashboard/pages/dashboard/dashboard')
        .then(m => m.Dashboard)
  },

  {
    path: 'categories',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/categories/categories')
        .then(m => m.Categories)
  },

  {
    path: 'admin/users',
    canActivate: [adminGuard],
    loadComponent: () =>
      import('./features/users/pages/user-management/user-management')
        .then(m => m.UserManagement)
  },

  // Document Upload - Must be before dynamic :id route
  {
    path: 'documents/upload',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/documents/pages/document-upload/document-upload')
        .then(m => m.DocumentUpload)
  },

  {
    path: 'documents',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/documents/documents')
        .then(m => m.Documents)
  },

  {
    path: 'documents/:id',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/documents/pages/document-details/document-details')
        .then(m => m.DocumentDetails)
  },

  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full'
  },

  {
    path: '**',
    redirectTo: 'login'
  }
];
