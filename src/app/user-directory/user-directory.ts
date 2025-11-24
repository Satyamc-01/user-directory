import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { UserService, User } from '../user-service';

@Component({
  selector: 'app-user-directory',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './user-directory.html',
  styleUrls: ['./user-directory.css']
})
export class UserDirectory {

  users$;
  loading$;
  error$;

  constructor(private userService: UserService) {
    this.users$   = this.userService.users$;
    this.loading$ = this.userService.loading$;
    this.error$   = this.userService.error$;

    this.userService.loadUsers();
  }

  trackById(index: number, user: User) {
    return user.id;
  }
}
