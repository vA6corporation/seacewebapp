import { Component, inject, signal } from '@angular/core'
import { HttpErrorResponse } from '@angular/common/http'
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms'
import { Router, RouterModule } from '@angular/router'
import { MaterialModule } from '../../material.module'
import { NavigationService } from '../../navigation/navigation.service'
import { FinanciersService } from '../financiers.service'

@Component({
    selector: 'app-create-financiers',
    imports: [MaterialModule, ReactiveFormsModule, RouterModule],
    templateUrl: './create-financiers.component.html',
    styleUrls: ['./create-financiers.component.sass']
})
export class CreateFinanciersComponent {

    private readonly formBuilder = inject(FormBuilder)
    private readonly financiersService = inject(FinanciersService)
    private readonly navigationService = inject(NavigationService)
    private readonly router = inject(Router)

    formGroup: FormGroup = this.formBuilder.group({
        document: ['', [Validators.required, Validators.minLength(11), Validators.maxLength(11)]],
        name: ['', Validators.required],
    })
    $isLoading = signal<boolean>(false)

    ngOnInit() {
        this.navigationService.setTitle('Nueva aseguradora')
    }

    async onSubmit() {
        if (this.formGroup.valid) {
            this.$isLoading.set(true)
            this.navigationService.loadBarStart()
            this.financiersService.create(this.formGroup.value).subscribe({
                next: () => {
                    this.$isLoading.set(false)
                    this.navigationService.loadBarFinish()
                    this.navigationService.showMessage('Registrado correctamente')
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
