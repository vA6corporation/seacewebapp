import { Component, inject, signal } from '@angular/core'
import { MAT_DIALOG_DATA } from '@angular/material/dialog'
import { MaterialModule } from '../../material.module'
import { SuretyModel } from '../surety.model'
import { SuretiesService } from '../sureties.service'
import { CommonModule } from '@angular/common'

@Component({
    selector: 'app-dialog-detail-sureties',
    imports: [MaterialModule, CommonModule],
    templateUrl: './dialog-detail-sureties.component.html',
    styleUrl: './dialog-detail-sureties.component.sass',
})
export class DialogDetailSuretiesComponent {

    private readonly suretyId: number = inject(MAT_DIALOG_DATA)
    private readonly suretiesService = inject(SuretiesService)

    readonly $surety = signal<SuretyModel | null>(null)

    ngOnInit() {
        this.fetchData()
    }

    fetchData() {
        this.suretiesService.getSuretyById(this.suretyId).subscribe(surety => {
            this.$surety.set(surety)
        })
    }

}
