import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DeletedSuretiesComponent } from './deleted-sureties.component';

describe('DeletedSuretiesComponent', () => {
  let component: DeletedSuretiesComponent;
  let fixture: ComponentFixture<DeletedSuretiesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DeletedSuretiesComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(DeletedSuretiesComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
