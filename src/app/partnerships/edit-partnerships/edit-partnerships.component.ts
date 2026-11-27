import { Component, inject, signal } from '@angular/core'
import { HttpErrorResponse } from '@angular/common/http'
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms'
import { MatDialog } from '@angular/material/dialog'
import { ActivatedRoute, RouterModule, Router } from '@angular/router'
import { DialogPartnershipItemsComponent } from '../dialog-partnership-items/dialog-partnership-items.component'
import { PartnershipItemModel } from '../partnership-item.model'
import { PartnershipsService } from '../partnerships.service'
import { NavigationService } from '../../navigation/navigation.service'
import { MaterialModule } from '../../material.module'
import { CommonModule } from '@angular/common'
import { DialogSearchBusinessesComponent } from '../../businesses/dialog-search-businesses/dialog-search-businesses.component'

@Component({
    selector: 'app-edit-partnerships',
    imports: [MaterialModule, ReactiveFormsModule, RouterModule, CommonModule],
    templateUrl: './edit-partnerships.component.html',
    styleUrls: ['./edit-partnerships.component.sass']
})
export class EditPartnershipsComponent {

    private readonly formBuilder = inject(FormBuilder)
    private readonly partnershipsService = inject(PartnershipsService)
    private readonly navigationService = inject(NavigationService)
    private readonly activatedRoute = inject(ActivatedRoute)
    private readonly matDialog = inject(MatDialog)
    private readonly router = inject(Router)

    formGroup: FormGroup = this.formBuilder.group({
        id: ['', Validators.required],
        document: '',
        name: ['', Validators.required],
        address: '',
        constitutedAt: '',
        email: '',
        phone: '',
        representativeNationality: '',
        representativeDocumentType: 'DNI',
        representativeDocument: ['', Validators.required],
        representativeName: ['', Validators.required],
        businessId: null,
    })
    $isLoading = signal<boolean>(false)
    $partnershipItems = signal<PartnershipItemModel[]>([])
    private partnershipId: number = 0

    ngOnInit() {
        this.navigationService.setTitle('Editar consorcio')
        this.partnershipId = this.activatedRoute.snapshot.params['partnershipId']
        this.partnershipsService.getPartnershipById(this.partnershipId).subscribe(partnership => {
            this.$partnershipItems.set(partnership.partnershipItems)
            this.formGroup.patchValue(partnership)
        })
    }

    onDialogSearchBusinesses() {
        const dialogRef = this.matDialog.open(DialogSearchBusinessesComponent, {
            width: '600px',
            position: { top: '20px' }
        })

        dialogRef.afterClosed().subscribe(business => {
            if (business) {
                const dialogRef = this.matDialog.open(DialogPartnershipItemsComponent, {
                    width: '600px',
                    position: { top: '20px' },
                    data: business
                })

                dialogRef.afterClosed().subscribe(partnershipItem => {
                    if (partnershipItem) {
                        this.$partnershipItems.update(values => [...values, partnershipItem])
                    }
                })
            }
        })
    }

    removeBusiness(index: number) {
        this.$partnershipItems.update(values => {
            values.splice(index, 1)
            return values
        })
    }

    onSubmit() {
        if (!this.$partnershipItems().length) {
            this.navigationService.showMessage('Agrega almenos un consorciado')
        } else {
            if (this.formGroup.valid) {
                this.$isLoading.set(true)
                this.navigationService.loadBarStart()
                this.partnershipsService.update(this.formGroup.value, this.$partnershipItems(), this.partnershipId).subscribe({
                    next: () => {
                        this.$isLoading.set(false)
                        this.navigationService.loadBarFinish()
                        this.navigationService.showMessage('Se han guardado los cambios')
                        this.router.navigate(['/partnerships'])
                    }, error: (error: HttpErrorResponse) => {
                        this.$isLoading.set(false)
                        this.navigationService.loadBarFinish()
                        this.navigationService.showMessage(error.error.message)
                    }
                })
            }
        }
    }
}
