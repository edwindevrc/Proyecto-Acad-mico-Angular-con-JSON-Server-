import { Component, OnInit, OnDestroy, signal } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { Datos } from './services/datos';
import { Subscription, interval } from 'rxjs';
import { startWith, switchMap } from 'rxjs/operators';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, CommonModule],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App implements OnInit, OnDestroy {
  title = 'evaluacion-angular';
  serverOnline = signal<boolean>(false);
  private sub?: Subscription;

  constructor(private datosService: Datos) {}

  ngOnInit(): void {
    // Verificar la conexión de inmediato y luego cada 5 segundos
    this.sub = interval(5000)
      .pipe(
        startWith(0),
        switchMap(() => this.datosService.checkBackendConnection())
      )
      .subscribe({
        next: (status) => this.serverOnline.set(status),
        error: () => this.serverOnline.set(false)
      });
  }

  ngOnDestroy(): void {
    if (this.sub) {
      this.sub.unsubscribe();
    }
  }
}
