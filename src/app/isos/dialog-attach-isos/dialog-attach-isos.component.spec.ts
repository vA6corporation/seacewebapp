import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DialogAttachIsosComponent } from './dialog-attach-isos.component';

describe('DialogAttachIsosComponent', () => {
  let component: DialogAttachIsosComponent;
  let fixture: ComponentFixture<DialogAttachIsosComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DialogAttachIsosComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(DialogAttachIsosComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
