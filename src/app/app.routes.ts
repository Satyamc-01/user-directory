import { Routes } from '@angular/router';
import { UserDirectory } from './user-directory/user-directory';
import { UserDetails } from './user-details/user-details';
import { CreateUser } from './create-user/create-user';
import { dashboardResolver } from './dashboard/dashboard.resolver';



export const routes: Routes = [
   {
  path: 'dashboard',
  loadComponent: () =>
    import('./dashboard/dashboard').then(m => m.Dashboard),
  resolve: {
    usersWithPosts: dashboardResolver
  }
},
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  { path: 'users', component: UserDirectory },
  { path: 'users/:id', component: UserDetails },
  { path: 'create-user', component: CreateUser },
  { path: '**', redirectTo: 'users' }
];
