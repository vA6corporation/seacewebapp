import { Routes } from '@angular/router'
import { IndexTendersComponent } from './index-tenders/index-tenders.component'
import { CreateTendersComponent } from './create-tenders/create-tenders.component'
import { EditTendersComponent } from './edit-tenders/edit-tenders.component'

export const routes: Routes = [
    { path: '', component: IndexTendersComponent },
    { path: 'create', component: CreateTendersComponent },
    { path: ':tenderId/edit', component: EditTendersComponent },
]
