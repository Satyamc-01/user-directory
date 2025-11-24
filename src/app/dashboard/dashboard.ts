import {
  Component,
  ChangeDetectionStrategy,
  ViewChild,
  ViewContainerRef,
  AfterViewInit,
  Type
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { UserService, User } from '../user-service';
import { Observable, Subject } from 'rxjs';
import {
  debounceTime,
  distinctUntilChanged,
  switchMap,
  map,
  take
} from 'rxjs/operators';
import { TotalUsersWidgetComponent } from './total-users-widget';
import { TotalPostsWidgetComponent } from './total-posts-widget';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { AddUser } from '../dialogs/add-user/add-user';
import { combineLatest } from 'rxjs';

type UserWithPostCount = User & { postCount: number };

interface WidgetConfig {
  key: 'totalUsers' | 'totalPosts';
  component: Type<any>;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterLink,
    MatButtonModule,
    MatDialogModule
  ],
  templateUrl: './dashboard.html',
  styleUrls: ['./dashboard.css'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class Dashboard implements AfterViewInit {
  usersWithPosts$!: Observable<UserWithPostCount[]>;

  search = '';
  private searchTerm$ = new Subject<string>();
  searchResults$!: Observable<User[]>;

  @ViewChild('widgetsContainer', { read: ViewContainerRef })
  widgetsContainer!: ViewContainerRef;

  widgets: WidgetConfig[] = [
    { key: 'totalUsers', component: TotalUsersWidgetComponent },
    { key: 'totalPosts', component: TotalPostsWidgetComponent }
  ];

  constructor(
    private userService: UserService,
    private route: ActivatedRoute,
    private dialog: MatDialog
  ) {
  this.usersWithPosts$ = this.userService.getUsersWithPostCounts();

  this.searchResults$ = this.searchTerm$.pipe(
    debounceTime(400),
    distinctUntilChanged(),
    switchMap(term => this.userService.searchUsers(term))
  );
}

  ngAfterViewInit(): void {
    this.usersWithPosts$
      .pipe(take(1))
      .subscribe(users => {
        const totalUsers = users.length;
        const totalPosts = users.reduce(
          (sum, u) => sum + (u.postCount ?? 0),
          0
        );

        this.widgetsContainer.clear();

        for (const widget of this.widgets) {
          const compRef = this.widgetsContainer.createComponent(widget.component);

          if (widget.key === 'totalUsers') {
            (compRef.instance as TotalUsersWidgetComponent).totalUsers = totalUsers;
          }

          if (widget.key === 'totalPosts') {
            (compRef.instance as TotalPostsWidgetComponent).totalPosts = totalPosts;
          }
        }
      });
  }

  onSearchChange(value: string) {
    this.search = value;
    this.searchTerm$.next(value);
  }

  selectUser(user: User) {
    this.userService.setSelectedUser(user);
  }

  openAddUserDialog() {
    const dialogRef = this.dialog.open(AddUser, {
      width: '400px'
    });

    dialogRef.afterClosed().subscribe(result => {
      if (!result) return;

      this.userService.addUser(result as Omit<User, 'id'>);
    });
  }

  trackById(index: number, user: User | UserWithPostCount) {
    return user.id;
  }
}
