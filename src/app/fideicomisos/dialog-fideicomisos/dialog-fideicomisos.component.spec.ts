import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DialogFideicomisosComponent } from './dialog-fideicomisos.component';

describe('DialogFideicomisosComponent', () => {
  let component: DialogFideicomisosComponent;
  let fixture: ComponentFixture<DialogFideicomisosComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DialogFideicomisosComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DialogFideicomisosComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
