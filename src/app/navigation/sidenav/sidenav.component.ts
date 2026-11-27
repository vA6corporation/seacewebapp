import { Component, inject, signal } from '@angular/core'
import { RouterModule } from '@angular/router'
import { MaterialModule } from '../../material.module'
import { UserModel } from '../../users/user.model'
import { AuthService } from '../../auth/auth.service'
import { Subscription } from 'rxjs'
import { GroupModel } from '../../groups/group.model'
import { InsuranceType } from '../../insurances/insurance-type.enum'

@Component({
    selector: 'app-sidenav',
    imports: [MaterialModule, RouterModule],
    templateUrl: './sidenav.component.html',
    styleUrl: './sidenav.component.sass'
})
export class SidenavComponent {

    private readonly authService = inject(AuthService)

    $user = signal<UserModel>(new UserModel())
    $group = signal<GroupModel>(new GroupModel())
    insuranceType = InsuranceType

    private handleAuth$: Subscription = new Subscription()

    ngOnDestroy() {
        this.handleAuth$.unsubscribe()
    }

    ngOnInit() {
        this.handleAuth$ = this.authService.handleAuth().subscribe(auth => {
            this.$user.set(auth.user)
            this.$group.set(auth.group)
        })
    }

}
