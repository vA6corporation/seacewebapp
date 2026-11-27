import { ComponentFixture, TestBed } from '@angular/core/testing';

import { IndexShareholdersComponent } from './index-shareholders.component';

describe('IndexShareholdersComponent', () => {
  let component: IndexShareholdersComponent;
  let fixture: ComponentFixture<IndexShareholdersComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [IndexShareholdersComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(IndexShareholdersComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
