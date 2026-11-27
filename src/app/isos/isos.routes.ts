import { Routes } from '@angular/router'
import { IsosComponent } from './isos/isos.component'
import { CreateIsosComponent } from './create-isos/create-isos.component'
import { EditIsosComponent } from './edit-isos/edit-isos.component'

export const routes: Routes = [
    { path: '', component: IsosComponent },
    { path: 'create', component: CreateIsosComponent },
    { path: ':isoId/edit', component: EditIsosComponent },
]
