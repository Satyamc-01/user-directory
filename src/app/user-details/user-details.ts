import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink, Router } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { UserService, User } from '../user-service';
import { take, filter } from 'rxjs/operators';

@Component({
  selector: 'app-user-details',
  standalone: true,
  imports: [CommonModule, RouterLink, ReactiveFormsModule],
  templateUrl: './user-details.html',
  styleUrls: ['./user-details.css']
})
export class UserDetails implements OnInit {
  user: User | undefined;
  editMode = false;
  form!: FormGroup;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private userService: UserService,
    private fb: FormBuilder
  ) {}

  posts: any[] = [];

ngOnInit(): void {
  const id = Number(this.route.snapshot.paramMap.get('id'));

  this.userService.selectedUser$
    .pipe(take(1))
    .subscribe(u => {
      if (u && u.id === id) {
        this.initializeForm(u);
      } else {
        this.loadFromUsersList(id);
      }
    });
}

private loadFromUsersList(id: number) {
  this.userService.users$
    .pipe(take(1))
    .subscribe(users => {
      const found = users.find(x => x.id === id);
      if (!found) {
        console.log("[UserDetails] User not found");
        this.router.navigate(['/users']);
        return;
      }
      this.initializeForm(found);
    });
}

private initializeForm(user: User) {
  this.user = user;
  this.form = this.fb.group({
    email: [user.email, [Validators.required, Validators.email]]
  });
}


  enableEdit() {
    if (!this.user) return;
    this.form.patchValue({ email: this.user.email });
    this.editMode = true;
  }

  saveEmail() {
    if (!this.user || this.form.invalid) return;

    const newEmail = this.form.value.email;

    this.userService.updateUser(this.user.id, { email: newEmail ?? '' });

    this.user = this.userService.getUserById(this.user.id);
    this.editMode = false;
  }

  cancelEdit() {
    this.editMode = false;
  }
}
