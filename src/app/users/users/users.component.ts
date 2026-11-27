import { Component, inject, signal } from '@angular/core'
import { PageEvent } from '@angular/material/paginator'
import { Subscription } from 'rxjs'
import { NavigationService } from '../../navigation/navigation.service'
import { UserModel } from '../user.model'
import { UsersService } from '../users.service'
import { HttpErrorResponse } from '@angular/common/http'
import { MaterialModule } from '../../material.module'
import { CommonModule } from '@angular/common'
import { RouterModule } from '@angular/router'
import { buildExcel } from '../../build-excel'

@Component({
    selector: 'app-users',
    imports: [MaterialModule, CommonModule, RouterModule],
    templateUrl: './users.component.html',
    styleUrls: ['./users.component.sass']
})
export class UsersComponent {

    private readonly usersService = inject(UsersService)
    private readonly navigationService = inject(NavigationService)

    displayedColumns: string[] = ['name', 'email', 'loginAt', 'actions']
    $dataSource = signal<UserModel[]>([])
    $length = signal<number>(0)
    pageSize: number = 10
    pageSizeOptions: number[] = [10, 20, 30]
    pageIndex: number = 0

    private handleAuth$: Subscription = new Subscription()
    private handleClickMenu$: Subscription = new Subscription()
    private handleSearch$: Subscription = new Subscription()

    ngOnDestroy() {
        this.handleAuth$.unsubscribe()
        this.handleClickMenu$.unsubscribe()
        this.handleSearch$.unsubscribe()
    }

    ngOnInit() {
        this.navigationService.setTitle('Usuarios')

        this.navigationService.setMenu([
            { id: 'excel_simple', label: 'Exportar excel', icon: 'file_download', show: false },
            { id: 'search', icon: 'search', show: true, label: '' },
        ])

        this.handleSearch$ = this.navigationService.handleSearch().subscribe(key => {
            this.navigationService.loadBarStart()
            this.usersService.getUsersByKey(key).subscribe({
                next: users => {
                    this.navigationService.loadBarFinish()
                    this.$dataSource.set(users)
                }, error: (error: HttpErrorResponse) => {
                    this.navigationService.loadBarFinish()
                    this.navigationService.showMessage(error.error.message)
                }
            })
        })

        this.handleClickMenu$ = this.navigationService.handleClickMenu().subscribe(id => {
            switch (id) {
                case 'excel_simple':
                    this.navigationService.loadBarFinish()
                    const wscols = [20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20]
                    let body = []
                    body.push([
                        'NOMBRE',
                        'EMAIL',
                    ])
                    for (const user of this.$dataSource()) {
                        body.push([
                            user.name,
                            user.email,
                        ])
                    }
                    const name = `USUARIOS`
                    buildExcel(body, name, wscols, [], [])
                    break

                default:
                    break
            }
        })

        this.fetchData()
        this.fetchCount()
    }

    fetchCount() {
        this.usersService.getCountUsers().subscribe(count => {
            this.$length.set(count)
        })
    }

    fetchData() {
        this.navigationService.loadBarStart()
        this.usersService.getUsersByPage(this.pageIndex + 1, this.pageSize).subscribe(users => {
            this.navigationService.loadBarFinish()
            this.$dataSource.set(users)
        })
    }

    onDeleteUser(userId: number) {
        const ok = confirm('Estas seguro de desactivar?...')
        if (ok) {
            this.navigationService.loadBarStart()
            this.usersService.delete(userId).subscribe(() => {
                this.navigationService.loadBarFinish()
                this.fetchData()
            })
        }
    }

    handlePageEvent(event: PageEvent) {
        this.pageIndex = event.pageIndex
        this.pageSize = event.pageSize
        this.fetchData()
    }

}
