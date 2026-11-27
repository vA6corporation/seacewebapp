import { Component, inject, signal } from '@angular/core'
import { MAT_DIALOG_DATA } from '@angular/material/dialog'
import { DomSanitizer, SafeUrl } from '@angular/platform-browser'
import { TendersService } from '../tenders.service'
import { TenderNodeModel } from '../tender-node.model'
import { MaterialModule } from '../../material.module'

export interface DialogAttachTendersData {
    fileType: string
    tenderId: string
}

@Component({
    selector: 'app-dialog-attach-tenders',
    imports: [MaterialModule],
    templateUrl: './dialog-attach-tenders.component.html',
    styleUrl: './dialog-attach-tenders.component.sass'
})
export class DialogAttachTendersComponent {

    private readonly sanitizer = inject(DomSanitizer)
    private readonly data: DialogAttachTendersData = inject(MAT_DIALOG_DATA)
    private readonly tendersService = inject(TendersService)

    $url = signal<SafeUrl>(this.sanitizer.bypassSecurityTrustResourceUrl(''))
    accept: string = 'application/pdf, image/png, image/gif, image/jpeg, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel, application/msword, .doc, .docx'
    $tenderNodes = signal<TenderNodeModel[]>([])
    tenderNodeId: any = ''
    tabIndex: number = 0

    ngOnInit() {
        this.fetchData()
    }

    fetchData() {
        this.tendersService.getTenderNodes(this.data.fileType, this.data.tenderId).subscribe(tenderNodes => {
            this.$tenderNodes.set(tenderNodes)
        })
    }

    async onSelectNode(tenderNode: TenderNodeModel) {
        this.tenderNodeId = tenderNode.id
        switch (tenderNode.mimeType) {
            case 'application/pdf': {
                this.tabIndex = 1
                const file = await this.tendersService.getFile(`tenderNodes/files/${tenderNode.id}`)
                const urlFile = window.URL.createObjectURL(file)
                this.$url.set(this.sanitizer.bypassSecurityTrustResourceUrl(urlFile))
                break
            }
            case 'image/jpeg':
            case 'image/png': {
                this.tabIndex = 1
                const file = await this.tendersService.getFile(`tenderNodes/files/${tenderNode.id}`)
                const urlFile = window.URL.createObjectURL(file)
                this.$url.set(this.sanitizer.bypassSecurityTrustResourceUrl(urlFile))
                break
            }
            default: {
                const file = await this.tendersService.getFile(`tenderNodes/files/${tenderNode.id}`)
                const urlFile = window.URL.createObjectURL(file)
                this.downloadFile(urlFile, tenderNode.name)
                break
            }
        }
    }

    onDeleteFile() {
        this.tabIndex = 0
        this.tendersService.deleteFile(this.tenderNodeId).subscribe(() => {
            this.tenderNodeId = ''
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

    onFileSelected(files: FileList | null, input: HTMLInputElement) {
        if (files !== null) {
            for (let index = 0; index < files.length; index++) {
                const file = files[index]
                const formData = new FormData()
                formData.append('file', file)
                this.tendersService.uploadFile(formData, this.data.fileType, this.data.tenderId).subscribe(tenderNode => {
                    this.fetchData()
                })
            }
        }
        input.value = ''
    }

}
