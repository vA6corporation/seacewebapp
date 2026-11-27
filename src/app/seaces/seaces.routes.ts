import { Routes } from "@angular/router";
import { SeacesComponent } from "./seaces/seaces.component";
import { CanActivateTeam } from '../auth/can-activate-team';

export const routes: Routes = [
    { path: '', component: SeacesComponent, canActivate: [CanActivateTeam], data: { routeName: 'seaces' } },
]
