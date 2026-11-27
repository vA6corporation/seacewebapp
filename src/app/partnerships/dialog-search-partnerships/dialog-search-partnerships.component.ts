import { Component, inject, signal } from '@angular/core'
import { PartnershipsService } from '../partnerships.service'
import { NavigationService } from '../../navigation/navigation.service'
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms'
import { PartnershipModel } from '../partnership.model'
import { HttpErrorResponse } from '@angular/common/http'
import { MaterialModule } from '../../material.module'
import { CommonModule } from '@angular/common'

@Component({
    selector: 'app-dialog-search-partnerships',
    imports: [MaterialModule, ReactiveFormsModule, CommonModule],
    templateUrl: './dialog-search-partnerships.component.html',
    styleUrl: './dialog-search-partnerships.component.sass'
})
export class DialogSearchPartnershipsComponent {

    private readonly formBuilder = inject(FormBuilder)
    private readonly partnershipsService = inject(PartnershipsService)
    private readonly navigationService = inject(NavigationService)

    formGroup: FormGroup = this.formBuilder.group({
        key: ['', Validators.required],
    })
    $partnerships = signal<PartnershipModel[]>([])

    onSubmit() {
        if (this.formGroup.valid) {
            this.navigationService.loadBarStart()
            const { key } = this.formGroup.value
            this.formGroup.reset()
            this.partnershipsService.getPartnershipsByKey(key).subscribe({
                next: partnerships => {
                    this.navigationService.loadBarFinish()
                    this.$partnerships.set(partnerships)
                }, error: (error: HttpErrorResponse) => {
                    this.navigationService.loadBarFinish()
                    this.navigationService.showMessage(error.error.message)
                }
            })
        }
    }

}
