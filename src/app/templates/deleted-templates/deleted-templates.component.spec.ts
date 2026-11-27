import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DeletedTemplatesComponent } from './deleted-templates.component';

describe('DeletedTemplatesComponent', () => {
  let component: DeletedTemplatesComponent;
  let fixture: ComponentFixture<DeletedTemplatesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DeletedTemplatesComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(DeletedTemplatesComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
