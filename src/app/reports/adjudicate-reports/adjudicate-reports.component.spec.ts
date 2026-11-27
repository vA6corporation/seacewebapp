import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdjudicateReportsComponent } from './adjudicate-reports.component';

describe('AdjudicateReportsComponent', () => {
  let component: AdjudicateReportsComponent;
  let fixture: ComponentFixture<AdjudicateReportsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdjudicateReportsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdjudicateReportsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
