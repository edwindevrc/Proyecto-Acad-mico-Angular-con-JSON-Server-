import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { map, catchError } from 'rxjs/operators';

export interface Producto {
  id: string;
  nombre: string;
  precio: number;
}


@Injectable({
  providedIn: 'root',
})


export class Datos {

  // URL de nuestro JSON Server
  private apiUrl = 'http://127.0.0.1:3000/productos';

  constructor(private http: HttpClient) { }

  // ACTIVIDAD 1: Consumir datos desde una clase/lista local de manera síncrona/asíncrona
  obtenerDatosLocales(): Observable<Producto[]> {
    const listaLocal: Producto[] = [
      { id: '101', nombre: 'Teclado Mecánico (Dato Local)', precio: 60 },
      { id: '102', nombre: 'Audífonos Bluetooth (Dato Local)', precio: 40 },
      { id: '103', nombre: 'Monitor Gamer (Dato Local)', precio: 300 },
      { id: '104', nombre: 'Silla Gamer (Dato Local)', precio: 150 },
      { id: '105', nombre: 'Webcam HD (Dato Local)', precio: 50 }
    ];

    // 'of' transforma nuestra lista estática en un Observable para  mantener consistencia
    return of(listaLocal);
  }

  // ACTIVIDAD 2: Consumir datos desde el Backend simulado (Método REST: GET)
  obtenerDatosBackend(): Observable<Producto[]> {
    // HttpClient usa un método GET y nos devuelve un Observable
    return this.http.get<Producto[]>(this.apiUrl);
  }

  // ACTIVIDAD 3: Agregar un nuevo producto usando el método POST
  agregarProducto(producto: Producto): Observable<Producto> {
    return this.http.post<Producto>(this.apiUrl, producto);
  }

  // ACTIVIDAD 4: Eliminar un producto por su ID usando el método DELETE
  eliminarProducto(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  // ACTIVIDAD 5: Actualizar un producto usando el método PUT
  actualizarProducto(producto: Producto): Observable<Producto> {
    return this.http.put<Producto>(`${this.apiUrl}/${producto.id}`, producto);
  }

  // Obtener un producto por ID (Método GET)
  obtenerProductoPorId(id: string): Observable<Producto> {
    return this.http.get<Producto>(`${this.apiUrl}/${id}`);
  }

  // Verificar si el backend está en línea
  checkBackendConnection(): Observable<boolean> {
    return this.http.get<any>(this.apiUrl).pipe(
      map(() => true),
      catchError(() => of(false))
    );
  }
}
