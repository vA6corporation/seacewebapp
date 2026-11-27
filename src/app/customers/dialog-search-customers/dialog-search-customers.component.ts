import { Component, inject, signal } from '@angular/core'
import { CustomerModel } from '../customer.model'
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms'
import { CustomersService } from '../customers.service'
import { NavigationService } from '../../navigation/navigation.service'
import { HttpErrorResponse } from '@angular/common/http'
import { MaterialModule } from '../../material.module'
import { CommonModule } from '@angular/common'

@Component({
    selector: 'app-dialog-search-customers',
    imports: [MaterialModule, ReactiveFormsModule, CommonModule],
    templateUrl: './dialog-search-customers.component.html',
    styleUrl: './dialog-search-customers.component.sass'
})
export class DialogSearchCustomersComponent {

    private readonly formBuilder = inject(FormBuilder)
    private readonly customersService = inject(CustomersService)
    private readonly navigationService = inject(NavigationService)

    formGroup: FormGroup = this.formBuilder.group({
        key: ['', Validators.required],
    })
    $customers = signal<CustomerModel[]>([])

    onSubmit() {
        if (this.formGroup.valid) {
            this.navigationService.loadBarStart()
            const { key } = this.formGroup.value
            this.formGroup.reset()
            this.customersService.getCustomersByKey(key).subscribe({
                next: customers => {
                    this.navigationService.loadBarFinish()
                    this.$customers.set(customers)
                }, error: (error: HttpErrorResponse) => {
                    this.navigationService.loadBarFinish()
                    this.navigationService.showMessage(error.error.message)
                }
            })
        }
    }

}
