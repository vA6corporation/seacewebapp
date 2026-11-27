import { Component, inject } from '@angular/core'
import { MaterialModule } from '../../material.module'
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms'
import { MatDialogRef } from '@angular/material/dialog'

@Component({
  selector: 'app-dialog-create-immovables',
  imports: [MaterialModule, ReactiveFormsModule],
  templateUrl: './dialog-create-immovables.component.html',
  styleUrl: './dialog-create-immovables.component.sass'
})
export class DialogCreateImmovablesComponent {

    constructor(
        private readonly matDialogRef: MatDialogRef<DialogCreateImmovablesComponent>,
    ) { }

    private readonly formBuilder = inject(FormBuilder)

    formGroup: FormGroup = this.formBuilder.group({
        description: ['', Validators.required],
        location: ['', Validators.required],
        landArea: ['', Validators.required],
        acquisitionAt: ['', Validators.required],
        inscription: ['', Validators.required],
        price: [null, Validators.required],
        mortgage: null,
        debt: null,
    })

    onSubmit() {
        if (this.formGroup.valid) {
            this.matDialogRef.close(this.formGroup.value)
        }
    }

}
