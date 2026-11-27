import { Component, inject, signal } from '@angular/core'
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog'
import { NavigationService } from '../../navigation/navigation.service'
import { FollowupsService } from '../followups.service'
import { UsersService } from '../../users/users.service'
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms'
import { UserModel } from '../../users/user.model'
import { Subscription } from 'rxjs'
import { HttpErrorResponse } from '@angular/common/http'
import { MaterialModule } from '../../material.module'
import { CommonModule } from '@angular/common'
import { SeaceModel } from '../../seaces/seace.model'
import { ColorsService } from '../../colors/colors.service'
import { ColorModel } from '../../colors/color.model'

@Component({
    selector: 'app-dialog-create-followups',
    imports: [MaterialModule, ReactiveFormsModule, CommonModule],
    templateUrl: './dialog-create-followups.component.html',
    styleUrl: './dialog-create-followups.component.sass'
})
export class DialogCreateFollowupsComponent {

    private readonly formBuilder = inject(FormBuilder)
    private readonly seace: SeaceModel = inject(MAT_DIALOG_DATA)
    private readonly navigationService = inject(NavigationService)
    private readonly followupsService = inject(FollowupsService)
    private readonly usersService = inject(UsersService)
    private readonly colorsService = inject(ColorsService)
    private readonly matDialogRef = inject(MatDialogRef)

    formGroup: FormGroup = this.formBuilder.group({
        seaceId: ['', Validators.required],
        publishedAt: ['', Validators.required],
        adjudicatedAt: '',
        objectContract: ['', Validators.required],
        name: '',
        phone: '',
        email: '',
        observation: '',
        colorCode: '',
        colorName: '',
        assignedUserId: null,
    })
    $isLoading = signal<boolean>(false)
    $users = signal<UserModel[]>([])
    $colors = signal<ColorModel[]>([])
    observations: string[] = [
        'NO CONTESTA, VOLVER A LLAMAR',
        'NO REQUERE FIANZA',
        'NO REQUIRE SEGUROS',
        'NO CALIFICA',
        'YA TRABAJA CON EL BANCO',
        'YA TRABAJA CON LA ASEGURADORA',
        'YA TIENE BROKER',
    ]

    private handleUsers$: Subscription = new Subscription()
    private handleColors$: Subscription = new Subscription()

    ngOnDestroy() {
        this.handleUsers$.unsubscribe()
        this.handleColors$.unsubscribe()
    }

    ngOnInit() {
        this.formGroup.patchValue({
            seaceId: this.seace.id,
            adjudicatedAt: this.seace.adjudicatedAt,
            publishedAt: this.seace.publishedAt,
            objectContract: this.seace.objectContract,
        })

        this.handleUsers$ = this.usersService.handleUsers().subscribe(users => {
            this.$users.set(users)
        })

        this.handleColors$ = this.colorsService.handleColors().subscribe(colors => {
            this.$colors.set(colors)
        })
    }

    onInputMobile(value: string) {
        let result = value.replace(/ /g, '')
        if (value.includes('+')) {
            result = result.slice(3)
        }
        this.formGroup.get('phone')?.patchValue(result)
    }

    onChangeObservations(observation: string) {
        this.formGroup.patchValue({ observation })
    }

    onSubmit() {
        if (this.formGroup.valid) {
            this.$isLoading.set(true)
            this.navigationService.loadBarStart()
            const followup = this.formGroup.value
            followup.colorCode = followup.colorCode || ''
            const foundColor = this.$colors().find(e => e.code === followup.colorCode)
            if (foundColor) {
                followup.colorName = foundColor.name
            } else {
                followup.colorName = ''
            }
            this.followupsService.create(followup).subscribe({
                next: () => {
                    this.$isLoading.set(false)
                    this.navigationService.loadBarFinish()
                    this.matDialogRef.close(true)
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
