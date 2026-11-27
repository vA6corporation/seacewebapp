import { Routes } from '@angular/router';
import { IndexFollowupsComponent } from './index-followups/index-followups.component';
import { CanActivateTeam } from '../auth/can-activate-team';

export const routes: Routes = [
    { path: '', component: IndexFollowupsComponent, canActivate: [CanActivateTeam], data: { routeName: 'followups' } },
];
