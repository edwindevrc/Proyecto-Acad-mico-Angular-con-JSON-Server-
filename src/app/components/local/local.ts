import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Datos, Producto } from '../../services/datos';

@Component({
  selector: 'app-local',
  standalone: true,
  imports: [CommonModule, FormsModule], // Importamos FormsModule para usar ngModel en el buscador
  templateUrl: './local.html',
  styleUrl: './local.scss',
})
export class Local implements OnInit {
  productos: Producto[] = [];
  searchTerm: string = '';

  constructor(private datosService: Datos) { }

  ngOnInit(): void {
    // Nos suscribimos al observable de datos locales
    this.datosService.obtenerDatosLocales().subscribe({
      next: (data) => {
        this.productos = data;
      },
      error: (err) => { 
        console.error('Error al obtener datos locales:', err);
      }
    });
  }

  // Filtrado reactivo de productos locales en base al término de búsqueda
  get productosFiltrados(): Producto[] {
    if (!this.searchTerm.trim()) {
      return this.productos;
    }
    const term = this.searchTerm.toLowerCase().trim();
    return this.productos.filter(prod => 
      prod.nombre.toLowerCase().includes(term) || 
      prod.id.includes(term)
    );
  }
}
