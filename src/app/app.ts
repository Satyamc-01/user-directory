import { Component, signal } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { UserDirectory } from './user-directory/user-directory';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, UserDirectory, RouterLink],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('user-directory');
}
