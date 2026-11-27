import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DialogDetailSuretiesComponent } from './dialog-detail-sureties.component';

describe('DialogDetailSuretiesComponent', () => {
  let component: DialogDetailSuretiesComponent;
  let fixture: ComponentFixture<DialogDetailSuretiesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DialogDetailSuretiesComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(DialogDetailSuretiesComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
