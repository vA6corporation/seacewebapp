import { Component, ElementRef, ViewChild, inject } from '@angular/core'
import { ReportsService } from '../reports.service'
import { MaterialModule } from '../../material.module'
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms'
import { Chart, ChartOptions, ChartType, registerables } from 'chart.js'
import ChartDataLabels from 'chartjs-plugin-datalabels'
import { NavigationService } from '../../navigation/navigation.service'
Chart.register(...registerables)

@Component({
    selector: 'app-adjudicate-reports',
    imports: [MaterialModule, ReactiveFormsModule],
    templateUrl: './adjudicate-reports.component.html',
    styleUrl: './adjudicate-reports.component.sass'
})
export class AdjudicateReportsComponent {

    constructor(
        private readonly navigationService: NavigationService,
        private readonly reportsService: ReportsService,
    ) { }

    private readonly formBuilder = inject(FormBuilder)

    @ViewChild('adjudicatedChart') adjudicatedChart!: ElementRef<HTMLCanvasElement>
    private chart: Chart | null = null
    formGroup: FormGroup = this.formBuilder.group({
        monthIndex: new Date().getMonth(),
        year: new Date().getFullYear()
    })
    years: number[] = []
    months: any[] = [
        { index: 0, label: 'ENERO' },
        { index: 1, label: 'FEBRERO' },
        { index: 2, label: 'MARZO' },
        { index: 3, label: 'ABRIL' },
        { index: 4, label: 'MAYO' },
        { index: 5, label: 'JUNIO' },
        { index: 6, label: 'JULIO' },
        { index: 7, label: 'AGOSTO' },
        { index: 8, label: 'SEPTIEMBRE' },
        { index: 9, label: 'OCTUBRE' },
        { index: 10, label: 'NOVIEMBRE' },
        { index: 11, label: 'DICIEMBRE' },
    ]

    ngOnInit() {
        this.navigationService.setTitle('Reportes')
        const startYear = 2024
        const currentYear = new Date().getFullYear()

        for (let index = startYear; index <= currentYear; index++) {
            this.years.push(index)
        }

        this.fetchData()
    }

    onChange() {
        this.fetchData()
    }

    fetchData() {
        const { monthIndex, year } = this.formGroup.value
        this.navigationService.loadBarStart()

        this.reportsService.getSummaryAdjudicates(monthIndex, year).subscribe(summaryAdjudicates => {
            this.navigationService.loadBarFinish()
            this.chart?.destroy()
            const labels: any[] = []
            const formatData: number[] = []
            const date = new Date(year, monthIndex + 1, 0)

            for (let index = 0; index < date.getDate(); index++) {
                const innerDate = new Date()
                innerDate.setDate(index + 1)
                const dateName = innerDate.toLocaleDateString('es-PE', { weekday: 'long' })
                let dayString = ''
                if (index < 9) {
                    dayString = `0${index + 1}`
                } else {
                    dayString = `${index + 1}`
                }
                labels.push(`${dayString} ${dateName}`)
                const foundDay = summaryAdjudicates.find((e: any) => {
                    if (new Date(e.adjudicatedAt).getDate() === index + 1) {
                        return e
                    }
                })
                if (foundDay) {
                    formatData.push(foundDay.count)
                } else {
                    formatData.push(0)
                }
            }

            const data = {
                labels,
                datasets: [
                    {
                        label: 'Procesos Adjudicados',
                        data: formatData,
                        fill: true,
                        datalabels: {
                            align: 'end',
                            anchor: 'end'
                        } as any
                    },
                ]
            }

            const config = {
                type: 'line' as ChartType,
                data: data,
                plugins: [ChartDataLabels],
                options: {
                    plugins: {
                        datalabels: {
                            backgroundColor: function (context) {
                                return 'rgba(73, 79, 87, 0.5)'
                            },
                            borderRadius: 4,
                            color: 'white',
                            font: {
                                weight: 'bold'
                            },
                            padding: 6
                        }
                    },
                    aspectRatio: 5 / 3,
                    layout: {
                        padding: {
                            top: 32,
                            right: 16,
                            bottom: 16,
                            left: 8
                        }
                    },
                    maintainAspectRatio: false,
                } as ChartOptions,
            }

            const canvas = this.adjudicatedChart.nativeElement
            this.chart = new Chart(canvas, config)
        })
    }

}
