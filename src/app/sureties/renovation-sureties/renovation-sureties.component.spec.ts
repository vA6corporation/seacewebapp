import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RenovationSuretiesComponent } from './renovation-sureties.component';

describe('RenovationSuretiesComponent', () => {
  let component: RenovationSuretiesComponent;
  let fixture: ComponentFixture<RenovationSuretiesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RenovationSuretiesComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(RenovationSuretiesComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
