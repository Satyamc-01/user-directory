import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-total-posts-widget',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="widget">
      <h3>Total Posts</h3>
      <p class="value">{{ totalPosts }}</p>
    </div>
  `,
  styleUrls: ['./total-posts-widget.css'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class TotalPostsWidgetComponent {
  @Input() totalPosts = 0;
}
