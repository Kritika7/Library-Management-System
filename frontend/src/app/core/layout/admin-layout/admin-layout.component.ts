import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { LayoutService } from '../../services/layout.service';
import { NavItem } from '../models/nav-item.model';
import { SidebarComponent } from '../sidebar/sidebar.component';
import { TopbarComponent } from '../topbar/topbar.component';
import { ToastContainerComponent } from '../../../shared/components/toast-container/toast-container.component';
import { ConfirmModalComponent } from '../../../shared/components/confirm-modal/confirm-modal.component';

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [RouterOutlet, SidebarComponent, TopbarComponent, ToastContainerComponent, ConfirmModalComponent],
  templateUrl: './admin-layout.component.html',
  styleUrl: './admin-layout.component.scss',
})
export class AdminLayoutComponent {
  readonly layout = inject(LayoutService);

  readonly navItems: NavItem[] = [
    { path: '/', label: 'Dashboard', icon: 'bi-speedometer2', exact: true },
    { path: '/books', label: 'Books', icon: 'bi-journal-bookmark', section: 'Catalog' },
    { path: '/members', label: 'Members', icon: 'bi-people', section: 'People' },
    { path: '/transactions', label: 'Issue / Return', icon: 'bi-arrow-left-right', section: 'Operations', exact: true },
    { path: '/transactions/history', label: 'History', icon: 'bi-clock-history' },
  ];
}
