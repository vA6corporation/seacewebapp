import { Component, inject } from '@angular/core'
import { Router, RouterModule } from '@angular/router'
import { AuthService } from '../../auth/auth.service'
import { NavigationService } from '../../navigation/navigation.service'
import { MaterialModule } from '../../material.module'
import { Subscription } from 'rxjs'

@Component({
    selector: 'app-subscription',
    imports: [MaterialModule, RouterModule],
    templateUrl: './subscription.component.html',
    styleUrls: ['./subscription.component.sass']
})
export class SubscriptionComponent {

    private readonly navigationService = inject(NavigationService)
    private readonly authService = inject(AuthService)
    private readonly router = inject(Router)

    groupId: number = 0
    private handleIsAuth$: Subscription = new Subscription()
    private handleAuth$: Subscription = new Subscription()

    ngOnDestroy() {
        this.handleIsAuth$.unsubscribe()
        this.handleAuth$.unsubscribe()
    }

    ngOnInit() {
        this.navigationService.setTitle('Renueve la suscripcion')

        this.handleIsAuth$ = this.authService.handleIsAuth().subscribe(isAuth => {
            if (isAuth && !this.authService.isDebtorCancel()) {
                this.router.navigate(['/'])
            }
            if (isAuth) {
                this.handleAuth$ = this.authService.handleAuth().subscribe(auth => {
                    this.groupId = auth.group.id
                })
            }
        })
    }

}
