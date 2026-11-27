import { Component, inject, signal } from '@angular/core'
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms'
import { FinanciersService } from '../financiers.service'
import { NavigationService } from '../../navigation/navigation.service'
import { FinancierModel } from '../financier.model'
import { HttpErrorResponse } from '@angular/common/http'
import { MaterialModule } from '../../material.module'
import { CommonModule } from '@angular/common'

@Component({
    selector: 'app-dialog-search-financiers',
    imports: [MaterialModule, ReactiveFormsModule, CommonModule],
    templateUrl: './dialog-search-financiers.component.html',
    styleUrl: './dialog-search-financiers.component.sass'
})
export class DialogSearchFinanciersComponent {

    private readonly formBuilder = inject(FormBuilder)
    private readonly financiersService = inject(FinanciersService)
    private readonly navigationService = inject(NavigationService)

    formGroup: FormGroup = this.formBuilder.group({
        key: ['', Validators.required],
    })
    $financiers = signal<FinancierModel[]>([])

    onSubmit() {
        if (this.formGroup.valid) {
            this.navigationService.loadBarStart()
            const { key } = this.formGroup.value
            this.formGroup.reset()
            this.financiersService.getFinanciersByKey(key).subscribe({
                next: financiers => {
                    this.navigationService.loadBarFinish()
                    this.$financiers.set(financiers)
                }, error: (error: HttpErrorResponse) => {
                    this.navigationService.loadBarFinish()
                    this.navigationService.showMessage(error.error.message)
                }
            })
        }
    }

}
