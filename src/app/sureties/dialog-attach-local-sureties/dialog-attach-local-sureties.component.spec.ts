import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DialogAttachLocalSuretiesComponent } from './dialog-attach-local-sureties.component';

describe('DialogAttachLocalSuretiesComponent', () => {
  let component: DialogAttachLocalSuretiesComponent;
  let fixture: ComponentFixture<DialogAttachLocalSuretiesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DialogAttachLocalSuretiesComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(DialogAttachLocalSuretiesComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
