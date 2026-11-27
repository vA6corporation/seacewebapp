import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DialogAttachSuretiesComponent } from './dialog-attach-sureties.component';

describe('DialogAttachSuretiesComponent', () => {
  let component: DialogAttachSuretiesComponent;
  let fixture: ComponentFixture<DialogAttachSuretiesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DialogAttachSuretiesComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DialogAttachSuretiesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
