import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DialogAttachLocalTendersComponent } from './dialog-attach-local-tenders.component';

describe('DialogAttachLocalTendersComponent', () => {
  let component: DialogAttachLocalTendersComponent;
  let fixture: ComponentFixture<DialogAttachLocalTendersComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DialogAttachLocalTendersComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DialogAttachLocalTendersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
