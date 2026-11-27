import { Routes } from '@angular/router';
import { SubscriptionComponent } from './subscription/subscription.component';
import { ChargeComponent } from './charge/charge.component';

export const routes: Routes = [
    { path: '', component: SubscriptionComponent },
    { path: ':groupId', component: ChargeComponent }
];
