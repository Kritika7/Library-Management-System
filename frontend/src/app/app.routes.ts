import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./core/layout/admin-layout/admin-layout.component').then((m) => m.AdminLayoutComponent),
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./features/dashboard/dashboard.component').then((m) => m.DashboardComponent),
      },
      {
        path: 'books',
        loadComponent: () =>
          import('./features/books/book-list/book-list.component').then((m) => m.BookListComponent),
      },
      {
        path: 'books/:id',
        loadComponent: () =>
          import('./features/books/book-detail/book-detail.component').then((m) => m.BookDetailComponent),
      },
      {
        path: 'members',
        loadComponent: () =>
          import('./features/members/member-list/member-list.component').then((m) => m.MemberListComponent),
      },
      {
        path: 'members/:id',
        loadComponent: () =>
          import('./features/members/member-detail/member-detail.component').then((m) => m.MemberDetailComponent),
      },
      {
        path: 'transactions',
        loadComponent: () =>
          import('./features/transactions/issue-return/issue-return.component').then((m) => m.IssueReturnComponent),
      },
      {
        path: 'transactions/history',
        loadComponent: () =>
          import('./features/transactions/transaction-history/transaction-history.component').then(
            (m) => m.TransactionHistoryComponent
          ),
      },
    ],
  },
  { path: '**', redirectTo: '' },
];
