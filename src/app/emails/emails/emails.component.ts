import { Component, inject, signal } from '@angular/core'
import { PageEvent } from '@angular/material/paginator'
import { Subscription } from 'rxjs'
import { NavigationService } from '../../navigation/navigation.service'
import { EmailModel } from '../email.model'
import { HttpErrorResponse } from '@angular/common/http'
import { MaterialModule } from '../../material.module'
import { CommonModule } from '@angular/common'
import { RouterModule } from '@angular/router'
import { buildExcel } from '../../build-excel'
import { EmailsService } from '../emails.service'

@Component({
    selector: 'app-emails',
    imports: [MaterialModule, CommonModule, RouterModule],
    templateUrl: './emails.component.html',
    styleUrl: './emails.component.sass'
})
export class EmailsComponent {

    private readonly emailsService = inject(EmailsService)
    private readonly navigationService = inject(NavigationService)

    displayedColumns: string[] = ['createdAt', 'email', 'surety', 'actions']
    $dataSource = signal<EmailModel[]>([])
    $length = signal<number>(0)
    pageSize: number = 10
    pageSizeOptions: number[] = [10, 20, 30]
    pageIndex: number = 0

    ngOnInit() {
        this.navigationService.setTitle('Emails enviandos')

        this.navigationService.setMenu([
            { id: 'excel_simple', label: 'Exportar excel', icon: 'file_download', show: false },
            { id: 'search', icon: 'search', show: true, label: '' },
        ])

        this.fetchData()
        this.fetchCount()
    }

    fetchCount() {
        this.emailsService.getCountEmails().subscribe(count => {
            this.$length.set(count)
        })
    }

    fetchData() {
        this.navigationService.loadBarStart()
        this.emailsService.getEmailsByPage(this.pageIndex + 1, this.pageSize).subscribe(users => {
            this.navigationService.loadBarFinish()
            this.$dataSource.set(users)
        })
    }

    handlePageEvent(event: PageEvent) {
        this.pageIndex = event.pageIndex
        this.pageSize = event.pageSize
        this.fetchData()
    }

}
