import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DialogAttachTendersComponent } from './dialog-attach-tenders.component';

describe('DialogAttachTendersComponent', () => {
  let component: DialogAttachTendersComponent;
  let fixture: ComponentFixture<DialogAttachTendersComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DialogAttachTendersComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DialogAttachTendersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
