import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DialogCreateShareholderIncomesComponent } from './dialog-create-shareholder-incomes.component';

describe('DialogCreateShareholderIncomesComponent', () => {
  let component: DialogCreateShareholderIncomesComponent;
  let fixture: ComponentFixture<DialogCreateShareholderIncomesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DialogCreateShareholderIncomesComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DialogCreateShareholderIncomesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
