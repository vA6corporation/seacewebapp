import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DialogDetailPartnershipsComponent } from './dialog-detail-partnerships.component';

describe('DialogDetailPartnershipsComponent', () => {
  let component: DialogDetailPartnershipsComponent;
  let fixture: ComponentFixture<DialogDetailPartnershipsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DialogDetailPartnershipsComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(DialogDetailPartnershipsComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
