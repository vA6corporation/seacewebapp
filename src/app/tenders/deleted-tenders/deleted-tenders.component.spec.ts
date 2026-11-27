import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DeletedTendersComponent } from './deleted-tenders.component';

describe('DeletedTendersComponent', () => {
  let component: DeletedTendersComponent;
  let fixture: ComponentFixture<DeletedTendersComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DeletedTendersComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(DeletedTendersComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
