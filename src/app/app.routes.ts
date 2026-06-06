import { Routes } from '@angular/router';
import { Local } from './components/local/local';
import { Backend } from './components/backend/backend';

export const routes: Routes = [

    { path: 'productos-locales', component: Local },
    { path: 'productos-backend', component: Backend },
    { path: '', redirectTo: '/productos-locales', pathMatch: 'full' } // Redirección por defecto


];
