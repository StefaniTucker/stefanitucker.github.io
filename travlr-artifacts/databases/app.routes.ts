import { Routes } from '@angular/router';
import { AddTrip } from '../add-trip/add-trip';
import { EditTrip } from '../edit-trip/edit-trip';
import { TripListing } from '../trip-listing/trip-listing';
import { Login } from './login/login';
import { adminGuard } from './admin.guard';
import { AdminUsers } from './admin-users';
import { AdminReservations } from './admin-reservations';
import { AdminSettings } from './admin-settings';
// Import the admin reservation analytics dashboard.
import { AdminAnalytics } from './admin-analytics';

export const routes: Routes = [
  { path: '', component: TripListing },
  { path: 'add-trip', component: AddTrip, canActivate: [adminGuard] },
  { path: 'edit-trip', component: EditTrip, canActivate: [adminGuard] },
  { path: 'login', component: Login },
  { path: 'admin-users', component: AdminUsers, canActivate: [adminGuard] },
  { path: 'admin-reservations', component: AdminReservations, canActivate: [adminGuard] },
  { path: 'settings', component: AdminSettings, canActivate: [adminGuard] },
  { path: 'admin-analytics', component: AdminAnalytics, canActivate: [adminGuard] },
  // Keep the wildcard route last so it only catches unknown URLs.
  { path: '**', redirectTo: '' },
];