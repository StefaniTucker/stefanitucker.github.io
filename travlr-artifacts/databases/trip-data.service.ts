import { Inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { Trip, TripPayload } from '../models/trip';
import { User } from '../models/user';
import { AuthResponse } from '../models/auth-response';
import { BROWSER_STORAGE } from '../storage';

/**
 * Centralizes the Angular SPA's access to the Express REST API.
 * The Express server runs on port 3000 while ng serve runs on port 4200.
 */
export interface AdminUserRecord { _id: string; name: string; email: string; role: string; createdAt?: string; }
export interface AdminReservationRecord { _id: string; tripCode: string; tripName: string; travelers: number; total: number; status: string; start: string; user?: { name?: string; email?: string }; }
export interface AdminReservationStats {
  summary: {
    totalReservations: number;
    bookedReservations: number;
    cancelledReservations: number;
    totalTravelers: number;
    totalRevenue: number;
  };
  tripBreakdown: {
    tripCode: string;
    tripName: string;
    totalReservations: number;
    bookedReservations: number;
    cancelledReservations: number;
    travelers: number;
    revenue: number;
  }[];
}

@Injectable({
  providedIn: 'root'
})
export class TripDataService {
  private readonly apiUrl = 'http://localhost:3000/api/trips';
  private readonly baseUrl = 'http://localhost:3000/api';

  constructor(
    private readonly http: HttpClient,
    @Inject(BROWSER_STORAGE) private readonly storage: Storage
  ) { }

  /** Retrieve every trip for the listing page. */
  getTrips(): Observable<Trip[]> {
    return this.http.get<Trip[]>(this.apiUrl);
  }

  /** Retrieve a trip by its unique trip code. The legacy API returns an array. */
  getTrip(tripCode: string): Observable<Trip[] | Trip> {
    return this.http.get<Trip[] | Trip>(`${this.apiUrl}/${encodeURIComponent(tripCode)}`);
  }

  /** Add a trip using the API's POST endpoint. */
  addTrip(trip: Trip | TripPayload): Observable<Trip> {
    return this.http.post<Trip>(this.apiUrl, this.toPayload(trip));
  }

  /** Delete a trip; the API restricts this operation to administrators. */
  deleteTrip(tripCode: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.apiUrl}/${encodeURIComponent(tripCode)}`);
  }

  /** Retrieve customer accounts and bookings for the admin tools. */
  getAdminUsers(): Observable<AdminUserRecord[]> {
    return this.http.get<AdminUserRecord[]>(`${this.baseUrl}/admin/users`);
  }

  getAdminReservations(): Observable<AdminReservationRecord[]> {
    return this.http.get<AdminReservationRecord[]>(`${this.baseUrl}/admin/reservations`);
  }

  getAdminReservationStats(startDate?: string, endDate?: string): Observable<AdminReservationStats> {
    let url = `${this.baseUrl}/admin/reservation-stats`;

    const params = new URLSearchParams();

    if (startDate) params.set('startDate', startDate);
    if (endDate) params.set('endDate', endDate);

    if (params.toString()) {
      url += `?${params.toString()}`;
    }

    return this.http.get<AdminReservationStats>(url);
  }

  deleteUser(userId: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.baseUrl}/admin/users/${encodeURIComponent(userId)}`);
  }

  cancelReservation(reservationId: string): Observable<AdminReservationRecord> {
    return this.http.put<AdminReservationRecord>(`${this.baseUrl}/reservations/${encodeURIComponent(reservationId)}/cancel`, {});
  }

  /** Update an existing trip using the API's PUT endpoint. */
  updateTrip(tripCode: string, trip: Trip | TripPayload): Observable<Trip> {
    return this.http.put<Trip>(
      `${this.apiUrl}/${encodeURIComponent(tripCode)}`,
      this.toPayload(trip),
    );
  }

  /** Log a user in and return the API's JWT response. */
  login(user: User, passwd: string): Observable<AuthResponse> {
    return this.handleAuthAPICall('login', user, passwd);
  }

  /** Create a user account. The API returns a JWT after registration. */
  register(user: User, passwd: string): Observable<AuthResponse> {
    return this.handleAuthAPICall('register', user, passwd);
  }

  private handleAuthAPICall(endpoint: string, user: User, passwd: string): Observable<AuthResponse> {
    const formData = {
      name: user.name,
      email: user.email,
      password: passwd
    };

    return this.http.post<AuthResponse>(`${this.baseUrl}/${endpoint}`, formData);
  }

  /** Never send MongoDB's internal _id from an HTML form. */
  private toPayload(trip: Trip | TripPayload): TripPayload {
    const { _id: ignoredId, ...payload } = trip as Trip;
    void ignoredId;
    return payload;
  }
}
