import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { UserService, User } from '../user-service';
import { Observable } from 'rxjs';

export type UserWithPostCount = User & { postCount: number };

export const dashboardResolver: ResolveFn<UserWithPostCount[]> = () => {
  const userService = inject(UserService);

  return userService.getUsersWithPostCounts();
};
