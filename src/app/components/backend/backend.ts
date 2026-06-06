import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Datos, Producto } from '../../services/datos';
import { Subscription } from 'rxjs';

interface Toast {
  id: number;
  type: 'success' | 'danger' | 'warning';
  title: string;
  desc: string;
}

@Component({
  selector: 'app-backend',
  standalone: true,
  imports: [CommonModule, FormsModule], // FormsModule es clave para ngModel en formularios y búsqueda
  templateUrl: './backend.html',
  styleUrl: './backend.scss',
})

export class Backend implements OnInit, OnDestroy {
  productos: Producto[] = [];
  searchTerm: string = '';
  loading: boolean = false;
  serverOnline: boolean = true;

  // Referencias para limpieza en OnDestroy
  private safetyTimeoutId?: any;
  private loadSub?: Subscription;

  // Sistema de Notificaciones Toasts en tiempo real
  toasts: Toast[] = [];
  private toastIdCounter = 0;

  // Estados de Modales
  showAddModal: boolean = false;
  showEditModal: boolean = false;

  // Modelos de datos para formularios
  newProduct: Omit<Producto, 'id'> = { nombre: '', precio: 0 };
  currentProduct: Producto = { id: '', nombre: '', precio: 0 };

  constructor(private datosService: Datos, private cdr: ChangeDetectorRef) { }

  ngOnInit(): void {

    // Ejecutamos la carga limpia
    this.cargarProductos();
  }

  ngOnDestroy(): void {
    // 1. Limpiamos el setTimeout activo para evitar fugas de memoria o errores en consola
    if (this.safetyTimeoutId) {
      clearTimeout(this.safetyTimeoutId);
    }
    // 2. Cancelamos la suscripción HTTP activa si el usuario cambia de pestaña a mitad de carga
    if (this.loadSub) {
      this.loadSub.unsubscribe();
    }
  }

  // Carga reactiva de los productos del JSON Server (GET)
  cargarProductos(): void {
    this.loading = true;

    // Si ya había un timeout corriendo por un reintento anterior, lo cancelamos
    if (this.safetyTimeoutId) {
      clearTimeout(this.safetyTimeoutId);
    }

    // Timeout de seguridad nativo de 1.5 segundos para evitar cargas infinitas si el servidor está caído
    this.safetyTimeoutId = setTimeout(() => {
      if (this.loading) {
        console.warn('Conexión lenta o caída. Abortando spinner visual.');
        this.loading = false;
        this.serverOnline = false;
        this.showToast('danger', 'Servidor fuera de línea', 'El servidor local no responde. Revisa la guía de conexión.');
      }
      this.safetyTimeoutId = undefined;
    }, 1500);

    // Cancelamos suscripción HTTP previa si reintentamos la carga
    if (this.loadSub) {
      this.loadSub.unsubscribe();
    }

    this.loadSub = this.datosService.obtenerDatosBackend().subscribe({
      next: (data) => {
        if (this.safetyTimeoutId) {
          clearTimeout(this.safetyTimeoutId);
          this.safetyTimeoutId = undefined;
        }
        this.productos = data;
        this.serverOnline = true;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        if (this.safetyTimeoutId) {
          clearTimeout(this.safetyTimeoutId);
          this.safetyTimeoutId = undefined;
        }
        console.error('Error al conectar con JSON Server:', err);
        this.serverOnline = false;
        this.loading = false;
        this.showToast('danger', 'Error de Conexión', 'No se pudo conectar con el servidor JSON Server.');
        this.cdr.detectChanges();
      }
    });
  }

  // Crear un nuevo producto (POST)
  crearProducto(): void {
    if (!this.newProduct.nombre.trim() || this.newProduct.precio < 0) {
      this.showToast('warning', 'Validación', 'Por favor ingresa un nombre válido y un precio mayor o igual a 0.');
      return;
    }

    // Generar un ID numérico correlativo seguro
    const maxId = this.productos.reduce((max, p) => {
      const numId = parseInt(p.id, 10);
      return isNaN(numId) ? max : Math.max(max, numId);
    }, 0);
    const generatedId = (maxId + 1).toString();

    const productoNuevo: Producto = {
      id: generatedId,
      nombre: this.newProduct.nombre.trim(),
      precio: this.newProduct.precio
    };

    this.datosService.agregarProducto(productoNuevo).subscribe({
      next: () => {
        this.cargarProductos();
        this.showToast('success', 'Producto Creado', `Se agregó "${productoNuevo.nombre}" exitosamente.`);
        this.closeAddModal();
      },
      error: (err) => {
        console.error('Error al agregar producto:', err);
        this.showToast('danger', 'Error', 'No se pudo registrar el producto en el servidor.');
      }
    });
  }

  // Abrir modal de edición
  openEditModal(producto: Producto): void {
    this.currentProduct = { ...producto }; // Clonamos para evitar modificar la tabla directamente
    this.showEditModal = true;
  }

  // Guardar cambios del producto (PUT)
  guardarEdicion(): void {
    if (!this.currentProduct.nombre.trim() || this.currentProduct.precio < 0) {
      this.showToast('warning', 'Validación', 'Por favor ingresa datos correctos.');
      return;
    }

    this.datosService.actualizarProducto(this.currentProduct).subscribe({
      next: () => {
        this.cargarProductos();
        this.showToast('success', 'Producto Actualizado', 'Los cambios se guardaron correctamente.');
        this.closeEditModal();
      },
      error: (err) => {
        console.error('Error al actualizar producto:', err);
        this.showToast('danger', 'Error', 'No se pudo actualizar el producto.');
      }
    });
  }

  // Eliminar un producto (DELETE)
  eliminarProducto(producto: Producto): void {
    if (confirm(`¿Estás seguro de que deseas eliminar "${producto.nombre}"?`)) {
      this.datosService.eliminarProducto(producto.id).subscribe({
        next: () => {
          this.cargarProductos();
          this.showToast('success', 'Producto Eliminado', `Se eliminó "${producto.nombre}" correctamente.`);
        },
        error: (err) => {
          console.error('Error al eliminar producto:', err);
          this.showToast('danger', 'Error', 'No se pudo eliminar el producto del servidor.');
        }
      });
    }
  }

  // Modales helpers
  openAddModal(): void {
    this.newProduct = { nombre: '', precio: 0 };
    this.showAddModal = true;
  }

  closeAddModal(): void {
    this.showAddModal = false;
  }

  closeEditModal(): void {
    this.showEditModal = false;
  }

  // Sistema auxiliar de notificaciones dinámicas (Toasts)
  showToast(type: 'success' | 'danger' | 'warning', title: string, desc: string): void {
    const id = ++this.toastIdCounter;
    this.toasts.push({ id, type, title, desc });

    // Eliminar automáticamente a los 4 segundos con suavidad
    setTimeout(() => {
      this.removeToast(id);
    }, 4000);
  }

  removeToast(id: number): void {
    this.toasts = this.toasts.filter(t => t.id !== id);
    this.cdr.detectChanges(); // 🔥 Asegura que el Toast desaparezca de la pantalla al instante

  }

  // Filtrado reactivo de productos del backend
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

  // Métricas estadísticas para el Dashboard (Getters dinámicos)
  get totalProductos(): number {
    return this.productos.length;
  }

  get valorInventario(): number {
    return this.productos.reduce((sum, p) => sum + p.precio, 0);
  }

  get precioPromedio(): number {
    if (this.productos.length === 0) return 0;
    return this.valorInventario / this.totalProductos;
  }
}
