import { Component, inject, signal } from '@angular/core'
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms'
import { BeneficiariesService } from '../beneficiaries.service'
import { NavigationService } from '../../navigation/navigation.service'
import { BeneficiaryModel } from '../beneficiary.model'
import { HttpErrorResponse } from '@angular/common/http'
import { MaterialModule } from '../../material.module'
import { CommonModule } from '@angular/common'

@Component({
    selector: 'app-dialog-search-beneficiaries',
    imports: [MaterialModule, ReactiveFormsModule, CommonModule],
    templateUrl: './dialog-search-beneficiaries.component.html',
    styleUrl: './dialog-search-beneficiaries.component.sass'
})
export class DialogSearchBeneficiariesComponent {

    private readonly formBuilder = inject(FormBuilder)
    private readonly beneficiariesService = inject(BeneficiariesService)
    private readonly navigationService = inject(NavigationService)

    formGroup: FormGroup = this.formBuilder.group({
        key: ['', Validators.required],
    })
    $beneficiaries = signal<BeneficiaryModel[]>([])

    onSubmit() {
        if (this.formGroup.valid) {
            this.navigationService.loadBarStart()
            const { key } = this.formGroup.value
            this.formGroup.reset()
            this.beneficiariesService.getBeneficiariesByKey(key).subscribe({
                next: beneficiaries => {
                    this.navigationService.loadBarFinish()
                    this.$beneficiaries.set(beneficiaries)
                }, error: (error: HttpErrorResponse) => {
                    this.navigationService.loadBarFinish()
                    this.navigationService.showMessage(error.error.message)
                }
            })
        }
    }

}
