import { Routes } from '@angular/router'
import { IndexTemplatesComponent } from './index-templates/index-templates.component'
import { CreateTemplatesComponent } from './create-templates/create-templates.component'
import { EditTemplatesComponent } from './edit-templates/edit-templates.component'

export const routes: Routes = [
    { path: '', component: IndexTemplatesComponent },
    { path: 'create', component: CreateTemplatesComponent },
    { path: ':templateId/edit', component: EditTemplatesComponent },
];
