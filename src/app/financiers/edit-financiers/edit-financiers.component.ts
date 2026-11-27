import { Component, inject, signal } from '@angular/core'
import { HttpErrorResponse } from '@angular/common/http'
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms'
import { ActivatedRoute, Router, RouterModule } from '@angular/router'
import { MaterialModule } from '../../material.module'
import { NavigationService } from '../../navigation/navigation.service'
import { FinanciersService } from '../financiers.service'

@Component({
    selector: 'app-edit-financiers',
    imports: [MaterialModule, ReactiveFormsModule, RouterModule],
    templateUrl: './edit-financiers.component.html',
    styleUrls: ['./edit-financiers.component.sass']
})
export class EditFinanciersComponent {

    private readonly formBuilder = inject(FormBuilder)
    private readonly financiersService = inject(FinanciersService)
    private readonly navigationService = inject(NavigationService)
    private readonly activatedRoute = inject(ActivatedRoute)
    private readonly router = inject(Router)

    formGroup: FormGroup = this.formBuilder.group({
        document: ['', Validators.required],
        name: ['', Validators.required],
    })

    $isLoading = signal<boolean>(false)
    private financierId: any = ''

    ngOnInit() {
        this.navigationService.setTitle('Editar aseguradora')
        this.financierId = this.activatedRoute.snapshot.params['financierId']
        this.financiersService.getFinancierById(this.financierId).subscribe(financier => {
            this.formGroup.patchValue(financier)
        })
    }

    onSubmit() {
        if (this.formGroup.valid) {
            this.$isLoading.set(true)
            this.navigationService.loadBarStart()
            this.financiersService.update(this.formGroup.value, this.financierId).subscribe({
                next: () => {
                    this.$isLoading.set(false)
                    this.navigationService.loadBarFinish()
                    this.navigationService.showMessage('Se han guardado los cambios')
                    this.router.navigate(['/financiers'])
                }, error: (error: HttpErrorResponse) => {
                    this.$isLoading.set(false)
                    this.navigationService.loadBarFinish()
                    this.navigationService.showMessage(error.error.message)
                }
            })
        }
    }
}
