import { Component, inject, signal } from '@angular/core'
import { HttpErrorResponse } from '@angular/common/http'
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms'
import { Router, RouterModule } from '@angular/router'
import { BeneficiariesService } from '../beneficiaries.service'
import { NavigationService } from '../../navigation/navigation.service'
import { MaterialModule } from '../../material.module'

@Component({
    selector: 'app-create-beneficiaries',
    imports: [MaterialModule, ReactiveFormsModule, RouterModule],
    templateUrl: './create-beneficiaries.component.html',
    styleUrls: ['./create-beneficiaries.component.sass']
})
export class CreateBeneficiariesComponent {

    constructor(
        private readonly beneficiariesService: BeneficiariesService,
        private readonly navigationService: NavigationService,
        private readonly router: Router,
    ) { }

    private readonly formBuilder = inject(FormBuilder)

    formGroup: FormGroup = this.formBuilder.group({
        document: ['', Validators.required],
        name: ['', Validators.required],
        email: '',
        phone: '',
        address: '',
        legalRepresentative: '',
        positionLegalRepresentative: '',
        contactPerson: '',
        positionContactPerson: '',
    })
    $isLoading = signal<boolean>(false)
    maxlength: number = 11

    ngOnInit() {
        this.navigationService.setTitle('Nuevo beneficiario')
    }

    onSubmit() {
        if (this.formGroup.valid) {
            this.$isLoading.set(true)
            this.navigationService.loadBarStart()
            this.beneficiariesService.create(this.formGroup.value).subscribe({
                next: () => {
                    this.$isLoading.set(false)
                    this.navigationService.loadBarFinish()
                    this.router.navigate(['/beneficiaries'])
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
