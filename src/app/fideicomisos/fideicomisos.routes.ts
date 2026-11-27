import { Routes } from '@angular/router'
import { FideicomisosComponent } from './fideicomisos/fideicomisos.component'
import { CreateFideicomisosComponent } from './create-fideicomisos/create-fideicomisos.component'
import { EditFideicomisosComponent } from './edit-fideicomisos/edit-fideicomisos.component'

export const routes: Routes = [
    { path: '', component: FideicomisosComponent },
    { path: 'create', component: CreateFideicomisosComponent },
    { path: ':fideicomisoId/edit', component: EditFideicomisosComponent },
]
