import { ComponentFixture, TestBed } from '@angular/core/testing';

import { IndexTendersComponent } from './index-tenders.component';

describe('IndexTendersComponent', () => {
  let component: IndexTendersComponent;
  let fixture: ComponentFixture<IndexTendersComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [IndexTendersComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(IndexTendersComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
