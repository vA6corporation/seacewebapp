import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DialogCreateShareholderImmovablesComponent } from './dialog-create-shareholder-immovables.component';

describe('DialogCreateShareholderImmovablesComponent', () => {
  let component: DialogCreateShareholderImmovablesComponent;
  let fixture: ComponentFixture<DialogCreateShareholderImmovablesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DialogCreateShareholderImmovablesComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DialogCreateShareholderImmovablesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
