import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DialogAttachLocalIsosComponent } from './dialog-attach-local-isos.component';

describe('DialogAttachLocalIsosComponent', () => {
  let component: DialogAttachLocalIsosComponent;
  let fixture: ComponentFixture<DialogAttachLocalIsosComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DialogAttachLocalIsosComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(DialogAttachLocalIsosComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
