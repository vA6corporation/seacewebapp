import { Component, EventEmitter, inject, signal } from '@angular/core'
import { MAT_DIALOG_DATA } from '@angular/material/dialog'
import { SuretiesService } from '../sureties.service'
import { SuretyModel } from '../surety.model'
import { MaterialModule } from '../../material.module'
import { SuretyType } from '../surety-type.enum'

@Component({
    selector: 'app-dialog-sureties',
    imports: [MaterialModule],
    templateUrl: './dialog-sureties.component.html',
    styleUrl: './dialog-sureties.component.sass'
})
export class DialogSuretiesComponent {

    private readonly tenderId: number = inject(MAT_DIALOG_DATA)
    private readonly suretiesService = inject(SuretiesService)

    $directs = signal<SuretyModel[]>([])
    $materials = signal<SuretyModel[]>([])
    $compliances = signal<SuretyModel[]>([])
    createSurety$: EventEmitter<void> = new EventEmitter()

    handleCreateSurety() {
        return this.createSurety$
    }

    onCreateSurety() {
        this.createSurety$.emit()
    }

    ngOnInit() {
        this.suretiesService.getSuretiesByTender(this.tenderId).subscribe(sureties => {
            this.$directs.set(sureties.filter(e => e.suretyType === SuretyType.DIRECT))
            this.$materials.set(sureties.filter(e => e.suretyType === SuretyType.MATERIAL))
            this.$compliances.set(sureties.filter(e => e.suretyType === SuretyType.COMPLIANCE))
        })
    }

}
