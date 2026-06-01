import {
  Component,
  ChangeDetectionStrategy,
  input,
} from '@angular/core';

@Component({
  selector: 'app-card',
  standalone: true,
  templateUrl: './card.component.html',
  styleUrl: './card.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CardComponent {
  readonly variant = input<'default' | 'gradient' | 'glass'>('default');
  readonly hoverable = input(true);
  readonly padding = input<'sm' | 'md' | 'lg'>('md');
}
