import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-total-users-widget',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="widget">
      <h3>Total Users</h3>
      <p class="value">{{ totalUsers }}</p>
    </div>
  `,
  styleUrls: ['./total-users-widget.css'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class TotalUsersWidgetComponent {
  @Input() totalUsers = 0;
}
