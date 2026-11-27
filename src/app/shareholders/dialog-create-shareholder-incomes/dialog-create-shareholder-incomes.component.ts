import { Component, inject } from '@angular/core'
import { MaterialModule } from '../../material.module'
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms'
import { MatDialogRef } from '@angular/material/dialog'

@Component({
    selector: 'app-dialog-create-shareholder-incomes',
    imports: [MaterialModule, ReactiveFormsModule],
    templateUrl: './dialog-create-shareholder-incomes.component.html',
    styleUrl: './dialog-create-shareholder-incomes.component.sass'
})
export class DialogCreateShareholderIncomesComponent {

    constructor(
        private readonly matDialogRef: MatDialogRef<DialogCreateShareholderIncomesComponent>,
    ) { }

    private readonly formBuilder = inject(FormBuilder)

    formGroup: FormGroup = this.formBuilder.group({
        source: ['', Validators.required],
        amount: [null, Validators.required],
    })

    onSubmit() {
        if (this.formGroup.valid) {
            this.matDialogRef.close(this.formGroup.value)
        }
    }

}
