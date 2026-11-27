import { Component, inject, signal } from '@angular/core'
import { HttpErrorResponse } from '@angular/common/http'
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms'
import { Router, RouterModule } from '@angular/router'
import { CustomersService } from '../customers.service'
import { UsersService } from '../../users/users.service'
import { Subscription } from 'rxjs'
import { NavigationService } from '../../navigation/navigation.service'
import { MaterialModule } from '../../material.module'
import { CommonModule } from '@angular/common'
import { UserModel } from '../../users/user.model'

@Component({
    selector: 'app-create-customers',
    imports: [MaterialModule, ReactiveFormsModule, RouterModule, CommonModule],
    templateUrl: './create-customers.component.html',
    styleUrls: ['./create-customers.component.sass']
})
export class CreateCustomersComponent {

    private readonly formBuilder = inject(FormBuilder)
    private readonly customersService = inject(CustomersService)
    private readonly navigationService = inject(NavigationService)
    private readonly usersService = inject(UsersService)
    private readonly router = inject(Router)

    formGroup: FormGroup = this.formBuilder.group({
        assignedUserId: null,
        documentType: ['RUC', Validators.required],
        document: ['', Validators.required],
        name: ['', Validators.required],
        email: ['', Validators.required],
        phone: ['', Validators.required],
        address: ['', Validators.required],
        partnershipName: ''
    })
    $users = signal<UserModel[]>([])
    $isLoading = signal<boolean>(false)

    private handleUsers$: Subscription = new Subscription()

    ngOnDestroy() {
        this.handleUsers$.unsubscribe()
    }

    ngOnInit() {
        this.navigationService.setTitle('Nuevo cliente')

        this.handleUsers$ = this.usersService.handleUsers().subscribe(users => {
            this.$users.set(users)
        })
    }

    onSubmit() {
        if (this.formGroup.valid) {
            this.$isLoading.set(true)
            this.navigationService.loadBarStart()
            this.customersService.create(this.formGroup.value).subscribe({
                next: () => {
                    this.$isLoading.set(false)
                    this.navigationService.loadBarFinish()
                    this.router.navigate(['/customers'])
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
