import { Component, inject, signal } from '@angular/core'
import { MAT_DIALOG_DATA } from '@angular/material/dialog'
import { FideicomisosService } from '../fideicomisos.service'
import { FideicomisoModel } from '../fideicomiso.model'
import { MaterialModule } from '../../material.module'
import { RouterModule } from '@angular/router'

@Component({
    selector: 'app-dialog-fideicomisos',
    imports: [MaterialModule, RouterModule],
    templateUrl: './dialog-fideicomisos.component.html',
    styleUrl: './dialog-fideicomisos.component.sass'
})
export class DialogFideicomisosComponent {

    readonly tenderId: number = inject(MAT_DIALOG_DATA)
    private readonly fideicomisosService = inject(FideicomisosService)

    $fideicomisos = signal<FideicomisoModel[]>([])

    ngOnInit() {
        this.fideicomisosService.getFideicomisosByTender(this.tenderId).subscribe(fideicomisos => {
            this.$fideicomisos.set(fideicomisos)
        })
    }

}
