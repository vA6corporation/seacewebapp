import { Component, ChangeDetectorRef, inject, signal } from '@angular/core'
import { HttpEvent, HttpEventType } from '@angular/common/http'
import { catchError, last, lastValueFrom, map } from 'rxjs'
import { MAT_DIALOG_DATA } from '@angular/material/dialog'
import { DomSanitizer, SafeUrl } from '@angular/platform-browser'
import { InsurancesService } from '../insurances.service'
import { InsuranceNodeModel, InsuranceFileType } from '../insurance-node.model'
import { MaterialModule } from '../../material.module'

export interface DialogAttachInsurancesData {
    fileType: InsuranceFileType
    insuranceId: string
}

@Component({
    selector: 'app-dialog-attach-insurances',
    imports: [MaterialModule],
    templateUrl: './dialog-attach-insurances.component.html',
    styleUrl: './dialog-attach-insurances.component.sass',
})
export class DialogAttachInsurancesComponent {

    private readonly sanitizer = inject(DomSanitizer)
    private readonly data: DialogAttachInsurancesData = inject(MAT_DIALOG_DATA)
    private readonly insurancesService = inject(InsurancesService)
    private readonly cdr = inject(ChangeDetectorRef)

    $url = signal<SafeUrl>(this.sanitizer.bypassSecurityTrustResourceUrl(''))
    accept: string = 'application/pdf, image/png, image/gif, image/jpeg, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel, application/msword, .doc, .docx'
    $insuranceNodes = signal<InsuranceNodeModel[]>([])
    insuranceNodeId: any = ''
    tabIndex: number = 0

    ngOnInit() {
        this.fetchData()
    }

    fetchData() {
        this.insurancesService.getInsuranceNodes(this.data.fileType, this.data.insuranceId).subscribe(insuranceNodes => {
            this.$insuranceNodes.set(insuranceNodes)
        })
    }

    async onSelectNode(insuranceNode: InsuranceNodeModel) {
        this.insuranceNodeId = insuranceNode.id
        switch (insuranceNode.mimeType) {
            case 'application/pdf': {
                this.tabIndex = 1
                this.$url.set(this.sanitizer.bypassSecurityTrustResourceUrl(`https://storage.googleapis.com/seaceapp.appspot.com/insurances/${insuranceNode.id}`))
                break
            }
            case 'image/jpeg':
            case 'image/png': {
                this.tabIndex = 1
                this.$url.set(this.sanitizer.bypassSecurityTrustResourceUrl(`https://storage.googleapis.com/seaceapp.appspot.com/insurances/${insuranceNode.id}`))
                break
            }
            default: {
                this.downloadFile(`https://storage.googleapis.com/seaceapp.appspot.com/insurances/${insuranceNode.id}`, insuranceNode.name)
                break
            }
        }
    }

    onDeleteFile() {
        this.tabIndex = 0
        this.insurancesService.deleteFile(this.insuranceNodeId).subscribe(() => {
            this.insuranceNodeId = ''
            this.fetchData()
        })
    }

    downloadFile(url: string, name: string) {
        var link = document.createElement("a")
        link.download = name
        link.href = url
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
    }

    async onFileSelected(files: FileList | null, input: HTMLInputElement) {
        if (files !== null) {
            const promises: Promise<any>[] = []

            for (let index = 0; index < files.length; index++) {
                const file = files[index]
                const formData = new FormData()
                formData.append('file', file)

                const insuranceNode: InsuranceNodeModel = {
                    id: 0,
                    name: file.name,
                    mimeType: file.type,
                    fileType: this.data.fileType,
                    size: file.size,
                    isLoding: true,
                    uploadProgress: 0
                }

                this.$insuranceNodes.update(values => [...values, insuranceNode])

                const getEventMessage = (event: HttpEvent<any>) => {
                    switch (event.type) {
                        case HttpEventType.UploadProgress:
                            const percentDone = event.total ? Math.round(100 * event.loaded / event.total) : 0
                            insuranceNode.uploadProgress = percentDone
                            break
                        case HttpEventType.Response:
                            insuranceNode.isLoding = false
                            return event.body
                    }
                    this.cdr.detectChanges()
                }

                const observable = this.insurancesService.createSignedUrl(insuranceNode, this.data.insuranceId)
                const { signedUrl } = await lastValueFrom(observable)

                const promise = lastValueFrom(this.insurancesService.uploadFile(signedUrl, file).pipe(
                    map(event => getEventMessage(event)),
                    last(), // return last (completed) message to caller
                    catchError((err, caught) => caught),
                ))

                promises.push(promise)
            }

            Promise.all(promises).then(() => {
                this.fetchData()
            })
        }
        input.value = ''
    }

}
