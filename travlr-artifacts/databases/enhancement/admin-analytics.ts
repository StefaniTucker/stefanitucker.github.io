// Import Angular features used by this component.
import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';

// Import the analytics response type and service.
import {
    AdminReservationStats,
    TripDataService
} from './services/trip-data.service';

// Define the admin analytics component.
@Component({
    selector: 'app-admin-analytics',
    standalone: true,
    imports: [CommonModule],

    // HTML template for the analytics dashboard.
    template: `
    <h2>Reservation Analytics</h2>

    <!-- Date filters allow the admin to view a specific date range. -->
    <div class="mb-3">
      <label for="startDate">Start date</label>
      <input
        id="startDate"
        type="date"
        class="form-control"
        [value]="startDate"
        (input)="startDate = $any($event.target).value"
      />

      <label for="endDate" class="mt-2">End date</label>
      <input
        id="endDate"
        type="date"
        class="form-control"
        [value]="endDate"
        (input)="endDate = $any($event.target).value"
      />

      <!-- Apply the selected date range to the analytics. -->
      <button
        type="button"
        class="btn btn-primary mt-3"
        (click)="loadStats()"
      >
        Apply Dates
      </button>

      <!-- Clear the dates and reload all reservation data. -->
      <button
        type="button"
        class="btn btn-secondary mt-3 ml-2"
        (click)="clearDates()"
      >
        Clear Dates
      </button>
    </div>

    <!-- Display an error if the analytics request fails. -->
    <div *ngIf="errorMessage" class="alert alert-danger" role="alert">
      {{ errorMessage }}
    </div>

    <!-- Display a message while data is loading. -->
    <p *ngIf="loading">Loading analytics...</p>

    <!-- Display the dashboard after analytics data is received. -->
    <div *ngIf="stats">

      <!-- Summary cards show overall reservation statistics. -->
      <div class="row mb-4">
        <div class="col-md-4 mb-3">
          <div class="card p-3">
            <h5>Total Reservations</h5>
            <h3>{{ stats.summary.totalReservations }}</h3>
          </div>
        </div>

        <div class="col-md-4 mb-3">
          <div class="card p-3">
            <h5>Booked Reservations</h5>
            <h3>{{ stats.summary.bookedReservations }}</h3>
          </div>
        </div>

        <div class="col-md-4 mb-3">
          <div class="card p-3">
            <h5>Cancelled Reservations</h5>
            <h3>{{ stats.summary.cancelledReservations }}</h3>
          </div>
        </div>

        <div class="col-md-6 mb-3">
          <div class="card p-3">
            <h5>Active Travelers</h5>
            <h3>{{ stats.summary.totalTravelers }}</h3>
          </div>
        </div>

        <div class="col-md-6 mb-3">
          <div class="card p-3">
            <h5>Active Booking Revenue</h5>
            <h3>{{ stats.summary.totalRevenue | currency:'USD' }}</h3>
          </div>
        </div>
      </div>

      <!-- Show reservation statistics for each trip. -->
      <h3>Reservation Breakdown by Trip</h3>

      <div class="table-responsive">
        <table class="table table-striped align-middle">
          <thead>
            <tr>
              <th>Trip</th>
              <th>Total Reservations</th>
              <th>Booked</th>
              <th>Cancelled</th>
              <th>Active Travelers</th>
              <th>Active Revenue</th>
            </tr>
          </thead>

          <tbody>
            <!-- Create one table row for each trip. -->
            <tr *ngFor="let trip of stats.tripBreakdown">
              <td>{{ trip.tripName }} ({{ trip.tripCode }})</td>
              <td>{{ trip.totalReservations }}</td>
              <td>{{ trip.bookedReservations }}</td>
              <td>{{ trip.cancelledReservations }}</td>
              <td>{{ trip.travelers }}</td>
              <td>{{ trip.revenue | currency:'USD' }}</td>
            </tr>

            <!-- Display a message when no trips match the dates. -->
            <tr *ngIf="!stats.tripBreakdown.length">
              <td colspan="6">No reservations found for this date range.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `
})

// Component class handles retrieving and displaying analytics data.
export class AdminAnalytics implements OnInit {
    // Stores the analytics returned by the backend.
    stats: AdminReservationStats | null = null;

    // Stores the dates selected by the administrator.
    startDate = '';
    endDate = '';

    // Tracks loading and request errors.
    loading = false;
    errorMessage = '';

    // Inject the service used to communicate with the backend.
    constructor(private readonly tripDataService: TripDataService) { }

    // Load analytics when the component opens.
    ngOnInit(): void {
        this.loadStats();
    }

    // Retrieve analytics using the selected date range.
    loadStats(): void {
        this.loading = true;
        this.errorMessage = '';

        this.tripDataService
            .getAdminReservationStats(this.startDate, this.endDate)
            .subscribe({
                // Store the returned statistics.
                next: (stats) => {
                    this.stats = stats;
                    this.loading = false;
                },

                // Display an error if the request fails.
                error: (error: HttpErrorResponse) => {
                    this.errorMessage =
                        error.error?.message || 'Analytics could not be retrieved.';
                    this.loading = false;
                }
            });
    }

    // Clear both dates and reload all analytics.
    clearDates(): void {
        this.startDate = '';
        this.endDate = '';
        this.loadStats();
    }
}