import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DialogAttachFideicomisosComponent } from './dialog-attach-fideicomisos.component';

describe('DialogAttachFideicomisosComponent', () => {
  let component: DialogAttachFideicomisosComponent;
  let fixture: ComponentFixture<DialogAttachFideicomisosComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DialogAttachFideicomisosComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(DialogAttachFideicomisosComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
