import { Component, inject, signal } from '@angular/core'
import { HttpErrorResponse } from '@angular/common/http'
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms'
import { ActivatedRoute, Router, RouterModule } from '@angular/router'
import { BeneficiariesService } from '../beneficiaries.service'
import { NavigationService } from '../../navigation/navigation.service'
import { MaterialModule } from '../../material.module'

@Component({
    selector: 'app-edit-beneficiaries',
    imports: [MaterialModule, ReactiveFormsModule, RouterModule],
    templateUrl: './edit-beneficiaries.component.html',
    styleUrls: ['./edit-beneficiaries.component.sass']
})
export class EditBeneficiariesComponent {

    private readonly formBuilder = inject(FormBuilder)
    private readonly beneficiariesService = inject(BeneficiariesService)
    private readonly navigationService = inject(NavigationService)
    private readonly activatedRoute = inject(ActivatedRoute)
    private readonly router = inject(Router)

    formGroup: FormGroup = this.formBuilder.group({
        document: ['', Validators.required],
        name: ['', Validators.required],
        email: ['', Validators.email],
        phone: '',
        address: '',
        legalRepresentative: '',
        positionLegalRepresentative: '',
        contactPerson: '',
        positionContactPerson: '',
    })
    $isLoading = signal<boolean>(false)
    maxlength: number = 11
    private beneficiaryId: number = 0

    ngOnInit() {
        this.navigationService.setTitle('Editar beneficiario')

        this.beneficiaryId = this.activatedRoute.snapshot.params['beneficiaryId']
        this.beneficiariesService.getBeneficiaryById(this.beneficiaryId).subscribe(beneficiary => {
            this.formGroup.patchValue(beneficiary)
        })
    }

    onSubmit() {
        if (this.formGroup.valid) {
            this.$isLoading.set(true)
            this.navigationService.loadBarStart()
            this.beneficiariesService.update(this.formGroup.value, this.beneficiaryId).subscribe({
                next: () => {
                    this.$isLoading.set(false)
                    this.navigationService.loadBarFinish()
                    this.router.navigate(['/beneficiaries'])
                    this.navigationService.showMessage('Se han guardado los cambios')
                }, error: (error: HttpErrorResponse) => {
                    this.$isLoading.set(false)
                    this.navigationService.loadBarFinish()
                    this.navigationService.showMessage(error.error.message)
                }
            })
        }
    }

}
