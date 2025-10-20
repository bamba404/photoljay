import { Component, inject, signal, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { NotificationService } from '../../../core/services/notification.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.css'
})
export class NavbarComponent implements OnInit, OnDestroy {
  authService = inject(AuthService);
  notificationService = inject(NotificationService);

  mobileMenuOpen = signal(false);
  private userSubscription?: Subscription;

  ngOnInit(): void {
    // Check if user is already logged in as moderator
    const currentUser = this.authService.getCurrentUser();
    if (currentUser?.role === 'MODERATOR') {
      this.loadPendingAnnoncesCount();
    }

    // Load pending annonces count when user logs in as moderator
    this.userSubscription = this.authService.currentUser$.subscribe(user => {
      if (user?.role === 'MODERATOR') {
        this.loadPendingAnnoncesCount();
      }
    });
  }

  ngOnDestroy(): void {
    this.userSubscription?.unsubscribe();
  }

  private loadPendingAnnoncesCount(): void {
    this.notificationService.getPendingAnnonces().subscribe();
  }

  toggleMobileMenu(): void {
    this.mobileMenuOpen.update(v => !v);
  }

  logout(): void {
    this.authService.logout().subscribe();
  }
}
