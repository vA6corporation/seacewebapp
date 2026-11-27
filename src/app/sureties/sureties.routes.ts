import { Routes } from '@angular/router'
import { CreateSuretiesComponent } from './create-sureties/create-sureties.component'
import { EditSuretiesComponent } from './edit-sureties/edit-sureties.component'
import { IndexSuretiesComponent } from './index-sureties/index-sureties.component'
import { RenovationSuretiesComponent } from './renovation-sureties/renovation-sureties.component'

export const routes: Routes = [
    { path: '', component: IndexSuretiesComponent },
    { path: 'create', component: CreateSuretiesComponent },
    { path: 'renovations', component: RenovationSuretiesComponent },
    { path: ':suretyId/edit', component: EditSuretiesComponent },
]
