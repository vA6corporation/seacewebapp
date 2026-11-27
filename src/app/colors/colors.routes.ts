import { Routes } from '@angular/router';
import { ColorsComponent } from './colors/colors.component'
import { EditColorsComponent } from './edit-colors/edit-colors.component'

export const routes: Routes = [
    { path: '', component: ColorsComponent },
    { path: ':colorId/edit', component: EditColorsComponent }
];
