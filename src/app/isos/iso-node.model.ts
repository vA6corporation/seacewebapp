export enum IsoFileType {
  	ISO = '01',
	  CERTIFICATE = '02',
}

export interface IsoNodeModel {
    id: number
    name: string
    mimeType: string
    fileType: IsoFileType
    size: number
    isLoding: boolean
    uploadProgress: number
}
