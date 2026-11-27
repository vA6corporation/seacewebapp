import { ComponentFixture, TestBed } from '@angular/core/testing';

import { IndexTemplatesComponent } from './index-templates.component';

describe('IndexTemplatesComponent', () => {
  let component: IndexTemplatesComponent;
  let fixture: ComponentFixture<IndexTemplatesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [IndexTemplatesComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(IndexTemplatesComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
