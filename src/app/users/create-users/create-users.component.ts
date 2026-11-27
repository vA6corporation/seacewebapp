import { Component, inject, signal } from '@angular/core'
import { HttpErrorResponse } from '@angular/common/http'
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms'
import { Router, RouterModule } from '@angular/router'
import { NavigationService } from '../../navigation/navigation.service'
import { UsersService } from '../users.service'
import { MaterialModule } from '../../material.module'

@Component({
    selector: 'app-create-users',
    imports: [MaterialModule, ReactiveFormsModule, RouterModule],
    templateUrl: './create-users.component.html',
    styleUrls: ['./create-users.component.sass']
})
export class CreateUsersComponent {

    private readonly formBuilder = inject(FormBuilder)
    private readonly navigationService = inject(NavigationService)
    private readonly usersService = inject(UsersService)
    private readonly router = inject(Router)

    formGroup: FormGroup = this.formBuilder.group({
        name: ['', Validators.required],
        email: ['', [Validators.required, Validators.email]],
        password: ['', [Validators.required, Validators.minLength(3)]],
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

    ngOnInit() {
        this.navigationService.setTitle('Nuevo usuario')
    }

    onSubmit() {
        if (this.formGroup.valid) {
            this.$isLoading.set(true)
            this.navigationService.loadBarStart()
            this.usersService.create(this.formGroup.value).subscribe({
                next: () => {
                    this.$isLoading.set(false)
                    this.navigationService.loadBarFinish()
                    this.router.navigate(['/users'])
                    this.usersService.loadUsers()
                    this.navigationService.showMessage('Registrado correctamente')
                }, error: (error: HttpErrorResponse) => {
                    this.$isLoading.set(false)
                    this.navigationService.loadBarFinish()
                    this.navigationService.showMessage(error.error.message)
                }
            })
        }
    }

}
