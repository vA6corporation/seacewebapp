import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DialogCreateImmovablesComponent } from './dialog-create-immovables.component';

describe('DialogCreateImmovablesComponent', () => {
  let component: DialogCreateImmovablesComponent;
  let fixture: ComponentFixture<DialogCreateImmovablesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DialogCreateImmovablesComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DialogCreateImmovablesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
