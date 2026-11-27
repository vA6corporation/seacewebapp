import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DialogAttachLocalFideicomisosComponent } from './dialog-attach-local-fideicomisos.component';

describe('DialogAttachLocalFideicomisosComponent', () => {
  let component: DialogAttachLocalFideicomisosComponent;
  let fixture: ComponentFixture<DialogAttachLocalFideicomisosComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DialogAttachLocalFideicomisosComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(DialogAttachLocalFideicomisosComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
