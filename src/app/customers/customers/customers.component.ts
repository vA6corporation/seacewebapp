import { Component, inject, signal } from '@angular/core'
import { MatDialog } from '@angular/material/dialog'
import { PageEvent } from '@angular/material/paginator'
import { ActivatedRoute, Params, Router, RouterModule } from '@angular/router'
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms'
import { Subscription } from 'rxjs'
import { first } from 'rxjs/operators'
import { CustomersService } from '../customers.service'
import { CustomerModel } from '../customer.model'
import { NavigationService } from '../../navigation/navigation.service'
import { MaterialModule } from '../../material.module'
import { HttpErrorResponse } from '@angular/common/http'
import { UsersService } from '../../users/users.service'
import { UserModel } from '../../users/user.model'
import { CommonModule } from '@angular/common'

@Component({
    selector: 'app-customers',
    imports: [MaterialModule, RouterModule, ReactiveFormsModule, CommonModule],
    templateUrl: './customers.component.html',
    styleUrls: ['./customers.component.sass']
})
export class CustomersComponent {

    private readonly formBuilder = inject(FormBuilder)
    private readonly customersService = inject(CustomersService)
    private readonly navigationService = inject(NavigationService)
    private readonly activatedRoute = inject(ActivatedRoute)
    private readonly usersService = inject(UsersService)
    private readonly router = inject(Router)

    formGroup: FormGroup = this.formBuilder.group({
        assignedUserId: ''
    })
    displayedColumns: string[] = ['document', 'name', 'partnershipName', 'email', 'formatPhone', 'assignedUser', 'actions']
    $dataSource = signal<CustomerModel[]>([])
    $length = signal<number>(0)
    pageSize: number = 10
    pageSizeOptions: number[] = [10, 30, 50]
    pageIndex: number = 0
    $users = signal<UserModel[]>([])
    private params: Params = {}

    private handleUsers$: Subscription = new Subscription()
    private handleSearch$: Subscription = new Subscription()

    ngOnDestroy() {
        this.handleUsers$.unsubscribe()
        this.handleSearch$.unsubscribe()
    }

    ngOnInit() {
        this.navigationService.setTitle('Clientes')

        this.navigationService.setMenu([
            { id: 'search', label: 'search', icon: 'search', show: true }
        ])

        this.handleUsers$ = this.usersService.handleUsers().subscribe(users => {
            this.$users.set(users)
        })

        const { pageIndex, pageSize } = this.activatedRoute.snapshot.queryParams

        if (pageIndex && pageSize) {
            this.pageIndex = Number(pageIndex)
            this.pageSize = Number(pageSize)
        }

        this.handleSearch$ = this.navigationService.handleSearch().subscribe(key => {
            this.navigationService.loadBarStart()
            this.customersService.getCustomersByKey(key).subscribe({
                next: customers => {
                    this.navigationService.loadBarFinish()
                    this.$dataSource.set(customers)
                }, error: (error: HttpErrorResponse) => {
                    this.navigationService.loadBarFinish()
                    this.navigationService.showMessage(error.error.message)
                }
            })
        })

        this.fetchData()
        this.fetchCount()
    }

    onUserChange() {
        const { assignedUserId } = this.formGroup.value
        Object.assign(this.params, { assignedUserId })
        this.fetchData()
        this.fetchCount()
    }

    fetchCount() {
        this.customersService.getCountCustomers(this.params).subscribe(count => {
            this.$length.set(count)
        })
    }

    fetchData() {
        this.navigationService.loadBarStart()
        this.customersService.getCustomersByPage(this.pageIndex + 1, this.pageSize, this.params).subscribe(customers => {
            this.navigationService.loadBarFinish()
            this.$dataSource.set(customers)
        })
    }

    handlePageEvent(event: PageEvent) {
        const { pageIndex, pageSize } = event
        this.pageIndex = pageIndex
        this.pageSize = pageSize

        const queryParams: Params = { pageIndex, pageSize }

        this.router.navigate([], {
            relativeTo: this.activatedRoute,
            queryParams: queryParams,
            queryParamsHandling: 'merge', // remove to replace all query params by provided
        })

        this.fetchData()
    }

}
