import { Component, Inject, inject } from '@angular/core'
import { FormArray, FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms'
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog'
import { MaterialModule } from '../../material.module'
import { ExperienceModel } from '../experience.model'
import { CommonModule } from '@angular/common'

@Component({
    selector: 'app-dialog-edit-experiences',
    imports: [MaterialModule, ReactiveFormsModule, CommonModule],
    templateUrl: './dialog-edit-experiences.component.html',
    styleUrls: ['./dialog-edit-experiences.component.sass']
})
export class DialogEditExperiencesComponent {

    constructor(
        @Inject(MAT_DIALOG_DATA)
        private readonly experience: ExperienceModel,
        private readonly dialogRef: MatDialogRef<DialogEditExperiencesComponent>
    ) { }

    private readonly formBuilder = inject(FormBuilder)

    ngOnInit() {
        this.dialogRef.disableClose = true
        this.formGroup.patchValue(this.experience)
        for (const experiencePartnership of this.experience.experiencePartnerships) {
            const formGroup = this.formBuilder.group({
                name: [experiencePartnership.name, Validators.required],
                participationPercent: [experiencePartnership.participationPercent, Validators.required],
            })
            this.formArray.push(formGroup)
        }
    }

    formArray: FormArray = this.formBuilder.array([])
    formGroup: FormGroup = this.formBuilder.group({
        convener: ['', Validators.required],
        objectDescription: ['', Validators.required],
        objectContract: ['', Validators.required],
        signaturedAt: ['', Validators.required],
        startAt: ['', Validators.required],
        endAt: ['', Validators.required],
        location: ['', Validators.required],
        price: ['', Validators.required],
        daysLimit: ['', Validators.required],
        advancedPercent: ['', Validators.required],
        partnershipName: '',
        partnershipParticipationPercent: null,
        experiencePartnerships: this.formArray,
        isCompleted: false,
        isOperator: false,
    })

    onAddExperiencePartnership() {
        const experiencePartnership = this.formBuilder.group({
            name: ['', Validators.required],
            participationPercent: ['', Validators.required],
        })
        this.formArray.push(experiencePartnership)
    }

    onDeleteExperiencePartnership(index: number) {
        this.formArray.removeAt(index)
    }

    onSubmit() {
        if (this.formGroup.valid) {
            this.dialogRef.close(this.formGroup.value)
        }
    }

}
