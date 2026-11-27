import { Component, inject, signal } from '@angular/core'
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms'
import { BusinessesService } from '../businesses.service'
import { NavigationService } from '../../navigation/navigation.service'
import { BusinessModel } from '../business.model'
import { HttpErrorResponse } from '@angular/common/http'
import { MaterialModule } from '../../material.module'
import { CommonModule } from '@angular/common'

@Component({
    selector: 'app-dialog-search-businesses',
    imports: [MaterialModule, ReactiveFormsModule, CommonModule],
    templateUrl: './dialog-search-businesses.component.html',
    styleUrl: './dialog-search-businesses.component.sass'
})
export class DialogSearchBusinessesComponent {

    private readonly formBuilder = inject(FormBuilder)
    private readonly businessesService = inject(BusinessesService)
    private readonly navigationService = inject(NavigationService)

    formGroup: FormGroup = this.formBuilder.group({
        key: ['', Validators.required],
    })
    $businesses = signal<BusinessModel[]>([])

    onSubmit() {
        if (this.formGroup.valid) {
            this.navigationService.loadBarStart()
            const key = this.formGroup.get('key')?.value
            this.formGroup.reset()
            this.businessesService.getBusinessesByKey(key).subscribe({
                next: businesses => {
                    this.navigationService.loadBarFinish()
                    this.$businesses.set(businesses)
                }, error: (error: HttpErrorResponse) => {
                    this.navigationService.loadBarFinish()
                    this.navigationService.showMessage(error.error.message)
                }
            })
        }
    }

}
