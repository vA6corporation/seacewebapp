import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DialogAttachInsurancesComponent } from './dialog-attach-insurances.component';

describe('DialogAttachInsurancesComponent', () => {
  let component: DialogAttachInsurancesComponent;
  let fixture: ComponentFixture<DialogAttachInsurancesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DialogAttachInsurancesComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(DialogAttachInsurancesComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
