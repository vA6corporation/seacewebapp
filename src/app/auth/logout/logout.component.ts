import { Component, inject, signal } from '@angular/core'
import { Router } from '@angular/router'
import { Subscription } from 'rxjs'
import { AuthService } from '../auth.service'
import { NavigationService } from '../../navigation/navigation.service'
import { MaterialModule } from '../../material.module'
import { CommonModule } from '@angular/common'
import { UserModel } from '../../users/user.model'

@Component({
    selector: 'app-logout',
    imports: [MaterialModule, CommonModule],
    templateUrl: './logout.component.html',
    styleUrls: ['./logout.component.sass']
})
export class LogoutComponent {

    private readonly router = inject(Router)
    private readonly authService = inject(AuthService)
    private readonly navigationService = inject(NavigationService)

    $user = signal<UserModel>(new UserModel())

    private handleAuth$: Subscription = new Subscription()

    ngOnDestroy() {
        this.handleAuth$.unsubscribe()
    }

    ngOnInit() {
        this.navigationService.setTitle('Cerrar sesion')

        this.handleAuth$ = this.authService.handleAuth().subscribe(auth => {
            this.$user.set(auth.user)
        })
    }

    onLogout() {
        this.authService.logout()
    }

}
