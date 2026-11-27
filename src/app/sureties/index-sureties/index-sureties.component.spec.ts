import { ComponentFixture, TestBed } from '@angular/core/testing';

import { IndexSuretiesComponent } from './index-sureties.component';

describe('IndexSuretiesComponent', () => {
  let component: IndexSuretiesComponent;
  let fixture: ComponentFixture<IndexSuretiesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [IndexSuretiesComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(IndexSuretiesComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
