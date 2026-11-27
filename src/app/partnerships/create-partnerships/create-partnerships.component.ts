import { Component, inject, signal } from '@angular/core'
import { CommonModule } from '@angular/common'
import { HttpErrorResponse } from '@angular/common/http'
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms'
import { MatDialog } from '@angular/material/dialog'
import { Router, RouterModule } from '@angular/router'
import { MaterialModule } from '../../material.module'
import { NavigationService } from '../../navigation/navigation.service'
import { DialogPartnershipItemsComponent } from '../dialog-partnership-items/dialog-partnership-items.component'
import { PartnershipItemModel } from '../partnership-item.model'
import { PartnershipsService } from '../partnerships.service'
import { DialogSearchBusinessesComponent } from '../../businesses/dialog-search-businesses/dialog-search-businesses.component'

@Component({
    selector: 'app-create-partnerships',
    imports: [MaterialModule, ReactiveFormsModule, RouterModule, CommonModule],
    templateUrl: './create-partnerships.component.html',
    styleUrls: ['./create-partnerships.component.sass']
})
export class CreatePartnershipsComponent {

    private readonly formBuilder = inject(FormBuilder)
    private readonly partnershipsService = inject(PartnershipsService)
    private readonly navigationService = inject(NavigationService)
    private readonly router = inject(Router)
    private readonly matDialog = inject(MatDialog)

    formGroup: FormGroup = this.formBuilder.group({
        document: '',
        name: ['', Validators.required],
        address: '',
        constitutedAt: null,
        email: '',
        phone: '',
        representativeDocumentType: 'DNI',
        representativeNationality: ['', Validators.required],
        representativeDocument: ['', Validators.required],
        representativeName: ['', Validators.required],
        businessId: null,
    })
    $isLoading = signal<boolean>(false)
    $partnershipItems = signal<PartnershipItemModel[]>([])

    ngOnInit() {
        this.navigationService.setTitle('Nuevo consorcio')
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

    onRemovePartnershipItem(index: number) {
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
                const partnership = this.formGroup.value
                partnership.partnershipItems = this.$partnershipItems()
                this.partnershipsService.create(partnership).subscribe({
                    next: () => {
                        this.$isLoading.set(false)
                        this.navigationService.loadBarFinish()
                        this.router.navigate(['/partnerships'])
                        this.navigationService.showMessage('Registrado correctamente')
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
