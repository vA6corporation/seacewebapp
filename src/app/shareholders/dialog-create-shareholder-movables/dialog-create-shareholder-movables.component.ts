import { Component, inject } from '@angular/core'
import { MaterialModule } from '../../material.module'
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms'
import { MatDialogRef } from '@angular/material/dialog'

@Component({
  selector: 'app-dialog-create-shareholder-movables',
  imports: [MaterialModule, ReactiveFormsModule],
  templateUrl: './dialog-create-shareholder-movables.component.html',
  styleUrl: './dialog-create-shareholder-movables.component.sass'
})
export class DialogCreateShareholderMovablesComponent {

    constructor(
        private readonly matDialogRef: MatDialogRef<DialogCreateShareholderMovablesComponent>,
    ) { }

    private readonly formBuilder = inject(FormBuilder)

    formGroup: FormGroup = this.formBuilder.group({
        description: ['', Validators.required],
        price: [null, Validators.required],
        isPawn: [false, Validators.required],
        pricePawn: [null, Validators.required],
        debt: [null, Validators.required],
        financier: ['', Validators.required],
    })

    onSubmit() {
        if (this.formGroup.valid) {
            this.matDialogRef.close(this.formGroup.value)
        }
    }

}
