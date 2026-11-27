import { Component, inject } from '@angular/core'
import { MaterialModule } from '../../material.module'
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms'
import { MatDialogRef } from '@angular/material/dialog'

@Component({
    selector: 'app-dialog-create-shareholder-immovables',
    imports: [MaterialModule, ReactiveFormsModule],
    templateUrl: './dialog-create-shareholder-immovables.component.html',
    styleUrl: './dialog-create-shareholder-immovables.component.sass'
})
export class DialogCreateShareholderImmovablesComponent {

    constructor(
        private readonly matDialogRef: MatDialogRef<DialogCreateShareholderImmovablesComponent>,
    ) { }

    private readonly formBuilder = inject(FormBuilder)

    formGroup: FormGroup = this.formBuilder.group({
        description: ['', Validators.required],
        location: ['', Validators.required],
        landArea: ['', Validators.required],
        constructionArea: ['', Validators.required],
        price: ['', Validators.required],
        isMortgage: false,
        mortgagePrice: null,
        debt: null,
        isFamilyHeritage: false,
        financier: '',
    })

    onSubmit() {
        if (this.formGroup.valid) {
            this.matDialogRef.close(this.formGroup.value)
        }
    }

}
