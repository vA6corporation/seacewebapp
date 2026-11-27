import { Component, inject, signal } from '@angular/core'
import { HttpErrorResponse } from '@angular/common/http'
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms'
import { Router } from '@angular/router'
import { AuthService } from '../auth.service'
import { NavigationService } from '../../navigation/navigation.service'
import { MaterialModule } from '../../material.module'

interface UserModel {
    id: number
    name: string
    email: string
    password: string
}

@Component({
    selector: 'app-login',
    imports: [MaterialModule, ReactiveFormsModule],
    templateUrl: './login.component.html',
    styleUrls: ['./login.component.sass']
})
export class LoginComponent {

    private readonly formBuilder = inject(FormBuilder)
    private readonly router = inject(Router)
    private readonly authService = inject(AuthService)
    private readonly navigationService = inject(NavigationService)

    version: string = '2.5'
    loginForm: FormGroup = this.formBuilder.group({
        email: ['', [Validators.required, Validators.email]],
        password: ['', [Validators.required, Validators.minLength(3)]],
        rememberme: false,
    })
    $isLoading = signal<boolean>(false)
    $newLogin = signal<boolean>(false)
    $rememberUsers = signal<UserModel[]>([])
    $hide = signal<boolean>(true)
    private db: IDBDatabase | null = null
    private count = 0

    ngOnInit() {
        this.navigationService.setTitle('LicitaMAS')
        this.loadDb().then(() => {
            this.loadUsers()
        })
        this.navigationService.loadBarFinish()
    }

    onSignup() {
        if (this.count >= 5) {
            this.router.navigate(['signup'])
        }
        this.count += 1
    }

    loadDb(): Promise<void> {
        return new Promise((resolve, reject) => {
            if (indexedDB) {
                const request = indexedDB.open('seace', 1)
                request.onsuccess = () => {
                    this.db = request.result
                    resolve()
                }

                request.onupgradeneeded = (e) => {
                    this.db = request.result
                    console.log('CREATE', this.db)
                    if (e.oldVersion < 1) {
                        this.db.createObjectStore('rememberUsers', { keyPath: 'id' })
                    }
                }

                request.onerror = (error) => {
                    console.log('Error', error)
                    reject()
                }
            } else {
                reject()
            }
        })
    }

    updateUser(user: UserModel) {
        const transaction = this.db?.transaction(['rememberUsers'], 'readwrite')
        const objectStore = transaction?.objectStore('rememberUsers')
        objectStore?.put(user)
    }

    onDeleteUser(userId: number, event: MouseEvent) {
        event.stopPropagation()
        const ok = confirm('Esta seguro de eliminar?...')
        if (ok && this.db !== null) {
            const transaction = this.db.transaction(['rememberUsers'], 'readwrite')
            const objectStore = transaction.objectStore('rememberUsers')
            const request = objectStore.delete(userId)
            request.onsuccess = () => {
                this.loadUsers()
            }
        }
    }

    getUser(userId: number): Promise<UserModel> {
        return new Promise((resolve, reject) => {
            if (this.db !== null) {
                const transaction = this.db.transaction(['rememberUsers'], 'readonly')
                const objectStore = transaction.objectStore('rememberUsers')
                const request = objectStore.get(userId)

                request.onsuccess = () => {
                    resolve(request.result)
                }
            }
        })
    }

    loadUsers() {
        if (this.db !== null) {
            const transaction = this.db.transaction(['rememberUsers'], 'readonly')
            const objectStore = transaction.objectStore('rememberUsers')
            const request = objectStore.openCursor()
            const rememberUsers: UserModel[] = []
            request.onsuccess = (e: any) => {
                const cursor = e.target.result
                if (cursor) {
                    rememberUsers.push(cursor.value)
                    cursor.continue()
                } else {
                    this.$rememberUsers.set(rememberUsers)
                }
            }
        }
    }

    onUserSelected(user: UserModel) {
        this.loginForm.patchValue(user)
        this.onSubmit()
    }

    onSubmit() {
        if (this.loginForm.valid) {
            this.$isLoading.set(true)
            this.navigationService.loadBarStart()
            const { email, password, rememberme } = this.loginForm.value
            this.authService.login(email, password).subscribe({
                next: auth => {
                    this.navigationService.loadBarFinish()
                    const {
                        accessToken,
                        user,
                        group,
                        payload
                    } = auth
                    if (rememberme) {
                        const user: UserModel = {
                            id: payload.userId,
                            name: payload.name,
                            email,
                            password,
                        }
                        this.updateUser(user)
                    }
                    this.$isLoading.set(false)
                    this.authService.setAccessToken(accessToken)
                    this.authService.setAuth(user, group)
                    this.authService.loggedIn()
                    this.router.navigate(['/'])
                }, error: (error: HttpErrorResponse) => {
                    this.$isLoading.set(false)
                    this.navigationService.loadBarFinish()
                    this.navigationService.showMessage(error.error.message)
                }
            })
        }
    }
}
