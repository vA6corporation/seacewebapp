import { Component, inject, signal } from '@angular/core'
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms'
import { HttpErrorResponse } from '@angular/common/http'
import { Router, RouterModule } from '@angular/router'
import { AuthService } from '../auth.service'
import { NavigationService } from '../../navigation/navigation.service'
import { MaterialModule } from '../../material.module'

@Component({
    selector: 'app-signup',
    imports: [MaterialModule, ReactiveFormsModule, RouterModule],
    templateUrl: './signup.component.html',
    styleUrls: ['./signup.component.sass']
})
export class SignupComponent {

    private readonly router = inject(Router)
    private readonly formBuilder = inject(FormBuilder)
    private readonly authService = inject(AuthService)
    private readonly navigationService = inject(NavigationService)


    formGroup: FormGroup = this.formBuilder.group({
        group: this.formBuilder.group({
            planType: 'ENTERPRICE',
            name: ['', Validators.required],
            phone: ['', Validators.required],
            observation: '',
        }),
        user: this.formBuilder.group({
            email: ['', [Validators.required, Validators.email]],
            password: ['7766', Validators.required],
            name: 'Admin',
            isAdmin: true,
            isSeace: true,
            isFollowup: true,
            isNotification: true,
            isBusiness: true,
            isInsurance: true,
            isIso: true,
            isReport: true,
            isUser: true,
        }),
    })
    $isLoading = signal(false)

    ngOnInit() {
        this.navigationService.setTitle('Nueva empresa')
    }

    onInputMobile(value: string) {
        let result = value.replace(/ /g, '')
        if (value.includes('+')) {
            result = result.slice(3)
        }
        this.formGroup.get('group.phone')?.patchValue(result)
    }

    onSubmit() {
        if (this.formGroup.valid) {
            this.$isLoading.set(true)
            const { group, user } = this.formGroup.value
            this.navigationService.loadBarStart()
            this.authService.signup(group, user).subscribe({
                next: () => {
                    this.navigationService.loadBarFinish()
                    this.navigationService.back()
                }, error: (error: HttpErrorResponse) => {
                    this.navigationService.loadBarFinish()
                    this.$isLoading.set(false)
                    alert(error.error.message)
                }
            })
        }
    }

}
