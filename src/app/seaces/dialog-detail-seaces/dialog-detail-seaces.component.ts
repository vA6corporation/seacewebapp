import { Component, inject, signal } from '@angular/core'
import { MAT_DIALOG_DATA } from '@angular/material/dialog'
import { SeacesService } from '../seaces.service'
import { SeaceModel } from '../seace.model'
import { MaterialModule } from '../../material.module'
import { CommonModule } from '@angular/common'
import { NavigationService } from '../../navigation/navigation.service'

@Component({
    selector: 'app-dialog-detail-seaces',
    imports: [MaterialModule, CommonModule],
    templateUrl: './dialog-detail-seaces.component.html',
    styleUrl: './dialog-detail-seaces.component.sass'
})
export class DialogDetailSeacesComponent {

    private readonly seaceId: number = inject(MAT_DIALOG_DATA)
    private readonly seacesService = inject(SeacesService)
    private readonly navigationService = inject(NavigationService)

    $seace = signal<SeaceModel | null>(null)

    ngOnInit() {
        this.seacesService.getSeaceById(this.seaceId).subscribe(seace => {
            this.$seace.set(seace)
        })
    }

    onClickCopy() {
        this.navigationService.showMessage('Copiado al portapapeles')
    }

}
