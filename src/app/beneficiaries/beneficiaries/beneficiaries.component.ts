import { Component, inject, signal } from '@angular/core'
import { HttpErrorResponse } from '@angular/common/http'
import { PageEvent } from '@angular/material/paginator'
import { Subscription } from 'rxjs'
import { BeneficiariesService } from '../beneficiaries.service'
import { BeneficiaryModel } from '../beneficiary.model'
import { NavigationService } from '../../navigation/navigation.service'
import { MaterialModule } from '../../material.module'
import { RouterModule } from '@angular/router'
import { CommonModule } from '@angular/common'

@Component({
    selector: 'app-beneficiaries',
    imports: [MaterialModule, RouterModule, CommonModule],
    templateUrl: './beneficiaries.component.html',
    styleUrls: ['./beneficiaries.component.sass']
})
export class BeneficiariesComponent {

    private readonly beneficiariesService = inject(BeneficiariesService)
    private readonly navigationService = inject(NavigationService)

    displayedColumns: string[] = ['document', 'name', 'email', 'phone', 'actions']
    $dataSource = signal<BeneficiaryModel[]>([])
    $length = signal<number>(0)
    pageSize: number = 10
    pageSizeOptions: number[] = [10, 20, 30]
    pageIndex: number = 0

    private handleSearch$: Subscription = new Subscription()

    ngOnDestroy() {
        this.handleSearch$.unsubscribe()
    }

    ngOnInit() {
        this.navigationService.setTitle('Beneficiarios')

        this.navigationService.setMenu([
            { id: 'search', label: 'search', icon: 'search', show: true }
        ])

        this.handleSearch$ = this.navigationService.handleSearch().subscribe(key => {
            this.navigationService.loadBarStart()
            this.beneficiariesService.getBeneficiariesByKey(key).subscribe({
                next: beneficiaries => {
                    this.navigationService.loadBarFinish()
                    this.$dataSource.set(beneficiaries)
                }, error: (error: HttpErrorResponse) => {
                    this.navigationService.loadBarFinish()
                    this.navigationService.showMessage(error.error.message)
                }
            })
        })

        this.fetchData()
        this.fetchCount()
    }

    fetchCount() {
        this.beneficiariesService.getCountBeneficiaries().subscribe(count => {
            this.$length.set(count)
        })
    }

    fetchData() {
        this.navigationService.loadBarStart()
        this.beneficiariesService.getBeneficiariesByPage(this.pageIndex + 1, this.pageSize).subscribe({
            next: beneficiaries => {
                this.navigationService.loadBarFinish()
                this.$dataSource.set(beneficiaries)
            }, error: (error: HttpErrorResponse) => {
                this.navigationService.loadBarFinish()
                this.navigationService.showMessage(error.error.message)
            }
        })
    }

    handlePageEvent(event: PageEvent) {
        this.pageIndex = event.pageIndex
        this.pageSize = event.pageSize
        this.fetchData()
    }

}
