import { Component, inject, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AnnonceService } from '../../core/services/annonce.service';
import type { Annonce } from '../../core/models/annonce.model';
import { TimeAgoPipe } from '../../shared/pipes/time-ago.pipe';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink, TimeAgoPipe, FormsModule],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css'
})
export class HomeComponent implements OnInit {
  private annonceService = inject(AnnonceService);
  
  allAnnonces = signal<Annonce[]>([]);
  loading = signal(true);
  error = signal<string | null>(null);
  
  // Search and Filter
  searchQuery = signal('');
  selectedFilter = signal<'all' | 'vip' | 'recent'>('all');
  sortBy = signal<'date' | 'price-asc' | 'price-desc'>('date');
  
  // Pagination
  currentPage = signal(1);
  itemsPerPage = 12;

  // Computed filtered and sorted annonces
  filteredAnnonces = computed(() => {
    let filtered = [...this.allAnnonces()];
    
    // Apply search
    const query = this.searchQuery().toLowerCase();
    if (query) {
      filtered = filtered.filter(a => 
        a.title.toLowerCase().includes(query) || 
        a.description.toLowerCase().includes(query)
      );
    }
    
    // Apply filter
    const filter = this.selectedFilter();
    if (filter === 'vip') {
      filtered = filtered.filter(a => a.isVip);
    } else if (filter === 'recent') {
      const threeDaysAgo = new Date();
      threeDaysAgo.setDate(threeDaysAgo.getDate() - 3);
      filtered = filtered.filter(a => new Date(a.createdAt) >= threeDaysAgo);
    }
    
    // Apply sorting
    const sort = this.sortBy();
    if (sort === 'price-asc') {
      filtered.sort((a, b) => a.price - b.price);
    } else if (sort === 'price-desc') {
      filtered.sort((a, b) => b.price - a.price);
    } else {
      // Default: VIP first, then by date
      filtered.sort((a, b) => {
        if (a.isVip && !b.isVip) return -1;
        if (!a.isVip && b.isVip) return 1;
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
    }
    
    return filtered;
  });
  
  // Computed paginated annonces
  paginatedAnnonces = computed(() => {
    const filtered = this.filteredAnnonces();
    const start = (this.currentPage() - 1) * this.itemsPerPage;
    const end = start + this.itemsPerPage;
    return filtered.slice(start, end);
  });
  
  // Computed total pages
  totalPages = computed(() => {
    return Math.ceil(this.filteredAnnonces().length / this.itemsPerPage);
  });
  
  // Computed page numbers for pagination
  pageNumbers = computed(() => {
    const total = this.totalPages();
    const current = this.currentPage();
    const pages: number[] = [];
    
    if (total <= 7) {
      for (let i = 1; i <= total; i++) {
        pages.push(i);
      }
    } else {
      if (current <= 3) {
        pages.push(1, 2, 3, 4, -1, total);
      } else if (current >= total - 2) {
        pages.push(1, -1, total - 3, total - 2, total - 1, total);
      } else {
        pages.push(1, -1, current - 1, current, current + 1, -1, total);
      }
    }
    
    return pages;
  });

  ngOnInit(): void {
    this.loadAnnonces();
  }

  loadAnnonces(): void {
    this.loading.set(true);
    this.annonceService.getAll().subscribe({
      next: (data) => {
        this.allAnnonces.set(data);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set('Erreur lors du chargement des annonces');
        this.loading.set(false);
      }
    });
  }
  
  onSearch(query: string): void {
    this.searchQuery.set(query);
    this.currentPage.set(1); // Reset to first page
  }
  
  onFilterChange(filter: 'all' | 'vip' | 'recent'): void {
    this.selectedFilter.set(filter);
    this.currentPage.set(1);
  }
  
  onSortChange(sort: 'date' | 'price-asc' | 'price-desc'): void {
    this.sortBy.set(sort);
    this.currentPage.set(1);
  }
  
  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages()) {
      this.currentPage.set(page);
      // Scroll to top
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }
  
  get annonces() {
    return this.paginatedAnnonces;
  }

  formatPrice(price: number): string {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'EUR'
    }).format(price);
  }
}