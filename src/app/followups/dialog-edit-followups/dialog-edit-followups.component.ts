import { Component, inject, signal } from '@angular/core'
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog'
import { NavigationService } from '../../navigation/navigation.service'
import { FollowupsService } from '../followups.service'
import { UsersService } from '../../users/users.service'
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms'
import { UserModel } from '../../users/user.model'
import { Subscription } from 'rxjs'
import { HttpErrorResponse } from '@angular/common/http'
import { MaterialModule } from '../../material.module'
import { CommonModule } from '@angular/common'
import { ColorsService } from '../../colors/colors.service'
import { ColorModel } from '../../colors/color.model'

@Component({
    selector: 'app-dialog-edit-followups',
    imports: [MaterialModule, ReactiveFormsModule, CommonModule],
    templateUrl: './dialog-edit-followups.component.html',
    styleUrl: './dialog-edit-followups.component.sass'
})
export class DialogEditFollowupsComponent {

    private readonly formBuilder = inject(FormBuilder)
    private readonly followupId: number = inject(MAT_DIALOG_DATA)
    private readonly navigationService = inject(NavigationService)
    private readonly followupsService = inject(FollowupsService)
    private readonly usersService = inject(UsersService)
    private readonly colorsService = inject(ColorsService)
    private readonly matDialogRef = inject(MatDialogRef)

    formGroup: FormGroup = this.formBuilder.group({
        name: '',
        phone: '',
        email: '',
        observation: '',
        assignedUserId: null,
        colorCode: '',
        colorName: '',
    })
    $isLoading = signal<boolean>(false)
    $users = signal<UserModel[]>([])
    $colors = signal<ColorModel[]>([])
    observations: string[] = [
        'NO CONTESTA, VOLVER A LLAMAR',
        'NO REQUERE FIANZA',
        'NO REQUERE SEGUROS',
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
        this.followupsService.getFollowupById(this.followupId).subscribe(followup => {
            this.formGroup.patchValue(followup)
        })

        this.usersService.handleUsers().subscribe(users => {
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
            this.followupsService.update(followup, this.followupId).subscribe({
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
