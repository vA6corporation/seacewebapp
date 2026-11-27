import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DeletedShareholdersComponent } from './deleted-shareholders.component';

describe('DeletedShareholdersComponent', () => {
  let component: DeletedShareholdersComponent;
  let fixture: ComponentFixture<DeletedShareholdersComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DeletedShareholdersComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(DeletedShareholdersComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
