import { IncomeModel } from './income.model'

export interface ShareholderModel {
    id: number
    documentType: string
    document: string
    name: string
    email: string
    phone: string
    annexed: string
    birthDate: string
    nationality: string

    countryOrigin: string
    addressResidence: string
    countryResidence: string
    districtResidence: string
    provinceResidence: string
    departmentResidence: string

    professionOccupation: string
    PEPInstitution: string
    PEPPositionn: string

    publicCompaniesCurrently: boolean
    publicCompaniesLast5year: boolean
    publicCompaniesInstitute: string
    publicCompaniesPosition: string
    publicCompaniesTime: string

    createdAt: any
    updatedAt: any
    userId: number
    businessId: number
    shareholderImmovables: any[]
    shareholderMovables: any[]
    shareholderIncomes: any[]
}
