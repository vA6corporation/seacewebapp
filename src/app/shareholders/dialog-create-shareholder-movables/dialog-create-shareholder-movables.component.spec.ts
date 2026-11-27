import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DialogCreateShareholderMovablesComponent } from './dialog-create-shareholder-movables.component';

describe('DialogCreateShareholderMovablesComponent', () => {
  let component: DialogCreateShareholderMovablesComponent;
  let fixture: ComponentFixture<DialogCreateShareholderMovablesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DialogCreateShareholderMovablesComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DialogCreateShareholderMovablesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
