import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DialogCreateMovablesComponent } from './dialog-create-movables.component';

describe('DialogCreateMovablesComponent', () => {
  let component: DialogCreateMovablesComponent;
  let fixture: ComponentFixture<DialogCreateMovablesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DialogCreateMovablesComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DialogCreateMovablesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
