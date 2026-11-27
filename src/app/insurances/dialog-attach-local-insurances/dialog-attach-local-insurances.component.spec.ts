import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DialogAttachLocalInsurancesComponent } from './dialog-attach-local-insurances.component';

describe('DialogAttachLocalInsurancesComponent', () => {
  let component: DialogAttachLocalInsurancesComponent;
  let fixture: ComponentFixture<DialogAttachLocalInsurancesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DialogAttachLocalInsurancesComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(DialogAttachLocalInsurancesComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
