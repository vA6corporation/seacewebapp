import { Component, inject, signal } from '@angular/core'
import { HttpErrorResponse } from '@angular/common/http'
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms'
import { ActivatedRoute, Router, RouterModule } from '@angular/router'
import { NavigationService } from '../../navigation/navigation.service'
import { UsersService } from '../users.service'
import { MaterialModule } from '../../material.module'
import { CommonModule } from '@angular/common'
import { Subscription } from 'rxjs'

@Component({
    selector: 'app-edit-users',
    imports: [MaterialModule, ReactiveFormsModule, RouterModule, CommonModule],
    templateUrl: './edit-users.component.html',
    styleUrls: ['./edit-users.component.sass']
})
export class EditUsersComponent {

    private readonly formBuilder = inject(FormBuilder)
    private readonly navigationService = inject(NavigationService)
    private readonly usersService = inject(UsersService)
    private readonly activatedRoute = inject(ActivatedRoute)
    private readonly router = inject(Router)

    formGroup: FormGroup = this.formBuilder.group({
        name: ['', Validators.required],
        email: ['', [Validators.required, Validators.email]],
        password: ['', Validators.required],
        isAdmin: false,
        isSeace: false,
        isFollowup: false,
        isNotification: false,
        isBusiness: false,
        isInsurance: false,
        isIso: false,
        isReport: false,
        isUser: false,
    })
    $isLoading = signal<boolean>(false)
    $hide = signal<boolean>(true)
    private userId: number = 0

    ngOnInit() {
        this.navigationService.setTitle('Editar usuario')
        this.userId = this.activatedRoute.snapshot.params['userId']

        this.usersService.getUserById(this.userId).subscribe(user => {
            this.formGroup.patchValue(user)
        })
    }

    onSubmit() {
        if (this.formGroup.valid) {
            this.$isLoading.set(true)
            this.navigationService.loadBarStart()
            this.usersService.update(this.formGroup.value, this.userId).subscribe({
                next: () => {
                    this.$isLoading.set(false)
                    this.navigationService.loadBarFinish()
                    this.router.navigate(['/users'])
                    this.navigationService.showMessage('Se han guardado los cambios')
                    this.usersService.loadUsers()
                }, error: (error: HttpErrorResponse) => {
                    this.$isLoading.set(false)
                    this.navigationService.loadBarFinish()
                    this.navigationService.showMessage(error.error.message)
                }
            })
        }
    }

}
