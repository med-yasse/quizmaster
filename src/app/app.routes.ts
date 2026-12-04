import { Routes } from '@angular/router';

export const routes: Routes = [
    {
        path: '',
        pathMatch: 'full',
        loadComponent: () => import('./features/accueil/accueil.component').then((m) => m.AccueilComponent)
    },
    { path: '**', redirectTo: '' }
];