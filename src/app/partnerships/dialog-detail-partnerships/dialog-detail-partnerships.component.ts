import { Component, inject, signal } from '@angular/core'
import { MAT_DIALOG_DATA } from '@angular/material/dialog'
import { MaterialModule } from '../../material.module'
import { PartnershipModel } from '../partnership.model'
import { PartnershipsService } from '../partnerships.service'
import { CommonModule } from '@angular/common'

@Component({
    selector: 'app-dialog-detail-partnerships',
    imports: [MaterialModule, CommonModule],
    templateUrl: './dialog-detail-partnerships.component.html',
    styleUrl: './dialog-detail-partnerships.component.sass',
})
export class DialogDetailPartnershipsComponent {

    private readonly partnershipId: number = inject(MAT_DIALOG_DATA)
    private readonly partnershipsService = inject(PartnershipsService)

    readonly $partnership = signal<PartnershipModel | null>(null)

    ngOnInit() {
        this.fetchData()
    }

    fetchData() {
        this.partnershipsService.getPartnershipById(this.partnershipId).subscribe(partnership => {
            this.$partnership.set(partnership)
        })
    }

}
