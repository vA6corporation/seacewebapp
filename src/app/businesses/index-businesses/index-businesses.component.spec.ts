import { ComponentFixture, TestBed } from '@angular/core/testing';

import { IndexBusinessesComponent } from './index-businesses.component';

describe('IndexBusinessesComponent', () => {
  let component: IndexBusinessesComponent;
  let fixture: ComponentFixture<IndexBusinessesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [IndexBusinessesComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(IndexBusinessesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
