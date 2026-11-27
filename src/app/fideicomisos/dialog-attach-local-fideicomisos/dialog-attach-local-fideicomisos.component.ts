import { Component, inject, signal } from '@angular/core'
import { MAT_DIALOG_DATA } from '@angular/material/dialog'
import { FileModel } from '../../file.model'
import { DomSanitizer, SafeUrl } from '@angular/platform-browser'
import { MaterialModule } from '../../material.module'

export interface DialogAttachLocalFideicomisosData {
    fileType: string
    files: FileModel[]
}

@Component({
    selector: 'app-dialog-attach-local-fideicomisos',
    imports: [MaterialModule],
    templateUrl: './dialog-attach-local-fideicomisos.component.html',
    styleUrl: './dialog-attach-local-fideicomisos.component.sass',
})
export class DialogAttachLocalFideicomisosComponent {

    private readonly sanitizer = inject(DomSanitizer)
    private readonly data: DialogAttachLocalFideicomisosData = inject(MAT_DIALOG_DATA)

    $url = signal<SafeUrl>(this.sanitizer.bypassSecurityTrustResourceUrl(''))
    accept: string = 'application/pdf, image/png, image/gif, image/jpeg, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel, application/msword, .doc, .docx'
    $files = signal<FileModel[]>([])
    selectNode: FileModel | null = null
    tabIndex: number = 0

    ngOnInit() {
        this.$files.set(this.data.files)
    }

    async onSelectNode(tenderNode: FileModel) {
        this.selectNode = tenderNode
        switch (tenderNode.mimeType) {
            case 'application/pdf': {
                this.tabIndex = 1
                this.$url.set(this.sanitizer.bypassSecurityTrustResourceUrl(tenderNode.objectUrl))
                break
            }
            case 'image/jpeg':
            case 'image/png': {
                this.tabIndex = 1
                this.$url.set(this.sanitizer.bypassSecurityTrustResourceUrl(tenderNode.objectUrl))
                break
            }
            default: {
                this.downloadFile(tenderNode.objectUrl, tenderNode.name)
                break
            }
        }
    }

    onDeleteFile() {
        this.tabIndex = 0
        const index = this.$files().findIndex(e => e == this.selectNode)
        this.$files.update(values => {
            values.splice(index, 1)
            return values
        })
        this.data.files.splice(index, 1)
        this.selectNode = null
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
                const objectUrl = URL.createObjectURL(file)
                const createFile: FileModel = {
                    file,
                    objectUrl,
                    name: file.name,
                    mimeType: file.type,
                    fileType: this.data.fileType,
                    size: file.size,
                }
                this.$files.update(values => [...values, createFile])
                this.data.files.push(createFile)
            }
        }
        input.value = ''
    }

}
