import { Component, inject, signal } from '@angular/core'
import { MatDialog } from '@angular/material/dialog'
import { PageEvent } from '@angular/material/paginator'
import { ActivatedRoute, Params, Router, RouterModule } from '@angular/router'
import { Subscription } from 'rxjs'
import { TemplateModel } from '../template.model'
import { TemplatesService } from '../templates.service'
import { NavigationService } from '../../navigation/navigation.service'
import { MaterialModule } from '../../material.module'
import { CommonModule } from '@angular/common'
import { DialogTemplatesComponent } from '../dialog-templates/dialog-templates.component'
import { AuthService } from '../../auth/auth.service'

@Component({
    selector: 'app-templates',
    imports: [MaterialModule, CommonModule, RouterModule],
    templateUrl: './templates.component.html',
    styleUrls: ['./templates.component.sass']
})
export class TemplatesComponent {

    private readonly templatesService = inject(TemplatesService)
    private readonly navigationService = inject(NavigationService)
    private readonly activatedRoute = inject(ActivatedRoute)
    private readonly authService = inject(AuthService)
    private readonly matDialog = inject(MatDialog)
    private readonly router = inject(Router)

    displayedColumns: string[] = ['createdAt', 'nomenclature', 'business', 'templatePartnership', 'beneficiary', 'actions']
    $dataSource = signal<TemplateModel[]>([])
    $length = signal<number>(0)
    pageSize: number = 10
    pageSizeOptions: number[] = [10, 20, 30]
    pageIndex: number = 0

    private handleClickMenu$: Subscription = new Subscription()
    private handleSearch$: Subscription = new Subscription()
    private handleIsAuth$: Subscription = new Subscription()

    ngOnDestroy() {
        this.handleSearch$.unsubscribe()
        this.handleClickMenu$.unsubscribe()
        this.handleIsAuth$.unsubscribe()
    }

    ngOnInit() {
        this.navigationService.setTitle('Formatos')

        this.handleIsAuth$ = this.authService.handleIsAuth().subscribe(isAuth => {
            if (isAuth && this.authService.isDebtorCancel()) {
                this.router.navigate(['/subscription'])
            }
        })

        this.handleSearch$ = this.navigationService.handleSearch().subscribe(key => {
            this.navigationService.loadBarStart()
            this.templatesService.getTemplatesByKey(key).subscribe(templates => {
                this.navigationService.loadBarFinish()
                this.$dataSource.set(templates)
            })
        })

        this.navigationService.setMenu([
            { id: 'search', label: 'search', icon: 'search', show: true },
            // { id: 'export_businesses', label: 'Exportar excel', icon: 'download', show: false }
        ])

        this.fetchData()
        this.fetchCount()
    }

    onDialogTemplates(template: TemplateModel) {
        this.matDialog.open(DialogTemplatesComponent, {
            position: { top: '20px' },
            width: '620px',
            maxWidth: '100%',
            data: template,
        })
    }

    handlePageEvent(event: PageEvent) {
        this.pageIndex = event.pageIndex
        this.pageSize = event.pageSize

        const queryParams: Params = { pageIndex: this.pageIndex, pageSize: this.pageSize }

        this.router.navigate([], {
            relativeTo: this.activatedRoute,
            queryParams: queryParams,
            queryParamsHandling: 'merge', // remove to replace all query params by provided
        })

        this.fetchData()
    }

    fetchCount() {
        this.templatesService.getTemplatesCount().subscribe(count => {
            this.$length.set(count)
        })
    }

    fetchData() {
        this.navigationService.loadBarStart()
        this.templatesService.getTemplatesByPage(this.pageIndex + 1, this.pageSize).subscribe(providers => {
            this.navigationService.loadBarFinish()
            this.$dataSource.set(providers)
        })
    }

    onDelete(templateId: number) {
        const ok = confirm('Esta seguro de archivar?...')
        if (ok) {
            this.templatesService.delete(templateId).subscribe(() => {
                this.navigationService.showMessage('Se han guardado los cambios')
                this.fetchData()
            })
        }
    }

}
