import { Component, inject, signal } from '@angular/core'
import { Router } from '@angular/router'
import { ActivatedRoute } from '@angular/router'
import { AuthService } from '../../auth/auth.service'
import { NavigationService } from '../../navigation/navigation.service'
import { MaterialModule } from '../../material.module'
import { UsersService } from '../../users/users.service'
import { GroupModel } from '../../groups/group.model'
import { UserModel } from '../../users/user.model'
import { GroupsService } from '../../groups/groups.service'

@Component({
    selector: 'app-charge',
    imports: [MaterialModule],
    templateUrl: './charge.component.html',
    styleUrl: './charge.component.sass'
})
export class ChargeComponent {

    private readonly navigationService = inject(NavigationService)
    private readonly activatedRoute = inject(ActivatedRoute)
    private readonly groupsService = inject(GroupsService)
    private readonly usersService = inject(UsersService)
    private readonly authService = inject(AuthService)
    private readonly router = inject(Router)

    private groupId: any = ''
    group: GroupModel = new GroupModel()
    $users = signal<UserModel[]>([])
    $charge = signal<number>(0)
    $chargePlan = signal<number>(0)
    $chargeUsers = signal<number>(0)
    $igv = signal<number>(0)

    ngOnInit() {
        this.navigationService.setTitle('Importe a pagar')
        this.groupId = this.activatedRoute.snapshot.params['groupId']
        this.groupsService.getGroupById(this.groupId).subscribe(group => {
            this.usersService.getUsersByPage(1, 20).subscribe(users => {
                this.group = group
                if (this.group.planType === 'ESSENTIAL') {
                    this.$chargePlan.set(199)
                } else {
                    this.$chargePlan.set(299)
                }
                this.$users.set(users.filter(e => !e.isAdmin))
                this.$chargeUsers.set(50 * this.$users().length)
                this.$igv.set((this.$chargePlan() + this.$chargeUsers()) * 0.18)
                this.$charge.set(this.$chargePlan() + this.$chargeUsers() + this.$igv())
            })
        })
    }

}
