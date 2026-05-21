# Frontend Architecture — Library Admin Dashboard

## Folder structure

```
src/
├── styles/
│   ├── _variables.scss      # Design tokens (indigo primary, surfaces)
│   ├── _layout.scss         # Sidebar, topbar, admin shell
│   └── _components.scss     # Panels, tables, empty states, workflow
├── styles.scss              # Global imports + Bootstrap overrides
└── app/
    ├── core/
    │   ├── layout/
    │   │   ├── admin-layout/    # Shell: sidebar + topbar + outlet
    │   │   ├── sidebar/
    │   │   ├── topbar/
    │   │   └── models/nav-item.model.ts
    │   ├── services/            # api, book, member, transaction, layout, alert
    │   ├── interceptors/
    │   └── models/
    ├── shared/
    │   ├── components/
    │   │   ├── page-header/
    │   │   ├── stat-card/
    │   │   ├── status-badge/
    │   │   ├── empty-state/
    │   │   ├── skeleton-table/
    │   │   ├── pagination-controls/
    │   │   ├── loading-spinner/
    │   │   ├── toast-container/
    │   │   └── confirm-modal/
    │   ├── services/            # toast, confirm
    │   └── utils/               # paginate, sortBy
    └── features/
        ├── dashboard/
        ├── books/
        │   ├── book-list/
        │   ├── book-detail/
        │   └── components/book-form-panel/
        ├── members/
        │   ├── member-list/
        │   ├── member-detail/
        │   └── components/member-form-panel/
        └── transactions/
            ├── issue-return/
            └── transaction-history/
```

## Layout

- **AdminLayoutComponent** wraps all routes with collapsible sidebar + sticky topbar
- **ToastService** + **ConfirmService** for global feedback (replaces inline alert banner)
- **Bootstrap 5** + **Bootstrap Icons** (CDN) + **Inter** font

## Routes

| Path | Screen |
|------|--------|
| `/` | Dashboard (KPI cards + recent activity) |
| `/books` | Books table/cards, filters, offcanvas CRUD |
| `/books/:id` | Book detail + lending history |
| `/members` | Members table/cards, offcanvas CRUD |
| `/members/:id` | Profile header + transaction summary |
| `/transactions` | Issue/return workflow |
| `/transactions/history` | Filterable history + export placeholder |

## Run

```bash
export PATH="/opt/homebrew/bin:$PATH"   # Node 18+
cd frontend && npm start
```

Open http://localhost:4200
